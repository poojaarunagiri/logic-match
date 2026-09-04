import json
import sqlite3
from database import get_db
from predicate_engine import PredicateEngine
from discrete_math import DiscreteMathEngine

def match_candidate_to_job(candidate_id: int, job_id: int, save_to_db: bool = True) -> dict:
    """
    Evaluates discrete predicate logic matching between candidate and job.
    Saves the proof trace and explanation to SQLite database.
    """
    conn = get_db()
    cursor = conn.cursor()

    # 1. Fetch Job
    cursor.execute("SELECT * FROM jobs WHERE id = ?", (job_id,))
    job_row = cursor.fetchone()
    if not job_row:
        conn.close()
        raise ValueError(f"Job {job_id} not found.")

    job = dict(job_row)

    # Fetch Job Skills
    cursor.execute("SELECT skill_name, is_required FROM job_skills WHERE job_id = ?", (job_id,))
    skills_rows = cursor.fetchall()
    job["required_skills"] = [r["skill_name"] for r in skills_rows if r["is_required"] == 1]
    job["preferred_skills"] = [r["skill_name"] for r in skills_rows if r["is_required"] == 0]

    # 2. Fetch Candidate
    cursor.execute("SELECT * FROM candidates WHERE id = ?", (candidate_id,))
    cand_row = cursor.fetchone()
    if not cand_row:
        conn.close()
        raise ValueError(f"Candidate {candidate_id} not found.")

    candidate = dict(cand_row)

    # Fetch Candidate Skills & Certs
    cursor.execute("SELECT skill_name FROM candidate_skills WHERE candidate_id = ?", (candidate_id,))
    candidate["skills"] = [r["skill_name"] for r in cursor.fetchall()]

    cursor.execute("SELECT cert_name FROM candidate_certifications WHERE candidate_id = ?", (candidate_id,))
    candidate["certifications"] = [r["cert_name"] for r in cursor.fetchall()]

    # 3. Run Predicate Logic Engine
    eval_result = PredicateEngine.evaluate_predicate_rules(job, candidate)

    # 4. Run Set Theory Engine
    set_analysis = DiscreteMathEngine.calculate_set_theory(
        job["required_skills"],
        candidate["skills"],
        job["preferred_skills"]
    )

    # 5. Fetch or Create Application
    cursor.execute("SELECT id FROM applications WHERE candidate_id = ? AND job_id = ?", (candidate_id, job_id))
    app_row = cursor.fetchone()
    if app_row:
        app_id = app_row["id"]
        if save_to_db:
            cursor.execute("UPDATE applications SET status = ? WHERE id = ?", (eval_result["eligibility_status"], app_id))
    else:
        if save_to_db:
            cursor.execute(
                "INSERT INTO applications (job_id, candidate_id, status) VALUES (?, ?, ?)",
                (job_id, candidate_id, eval_result["eligibility_status"])
            )
            app_id = cursor.lastrowid
        else:
            app_id = 0

    # 6. Save or Update Match Result
    if save_to_db and app_id:
        proof_json = json.dumps(eval_result["proof_steps"])
        missing_json = json.dumps(eval_result["missing_predicates"])

        cursor.execute("""
        INSERT INTO match_results 
        (application_id, job_id, candidate_id, eligibility_status, match_score, required_passed, preferred_passed, proof_trace_json, explanation_text, missing_predicates_json, evaluated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(application_id) DO UPDATE SET
            eligibility_status = excluded.eligibility_status,
            match_score = excluded.match_score,
            required_passed = excluded.required_passed,
            preferred_passed = excluded.preferred_passed,
            proof_trace_json = excluded.proof_trace_json,
            explanation_text = excluded.explanation_text,
            missing_predicates_json = excluded.missing_predicates_json,
            evaluated_at = CURRENT_TIMESTAMP
        """, (
            app_id,
            job_id,
            candidate_id,
            eval_result["eligibility_status"],
            eval_result["match_score"],
            1 if eval_result["required_passed"] else 0,
            1 if len(eval_result["pref_skill_evals"]) > 0 and any(p["found"] for p in eval_result["pref_skill_evals"]) else 0,
            proof_json,
            eval_result["explanation"],
            missing_json
        ))
        conn.commit()

    conn.close()

    return {
        "job": job,
        "candidate": candidate,
        "evaluation": eval_result,
        "set_theory": set_analysis
    }
