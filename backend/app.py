import os
import json
import sqlite3
import jwt
from functools import wraps
from datetime import datetime, timezone, timedelta
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename

from database import get_db, init_db
from resume_parser import extract_text_from_pdf, extract_candidate_info
from predicate_engine import PredicateEngine
from discrete_math import DiscreteMathEngine
from matcher import match_candidate_to_job

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "logicmatch-discrete-math-capstone-secret-2026")
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
ALLOWED_EXTENSIONS = {"pdf"}

# JWT Token Helpers
def create_token(user_id, email, role, name):
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "name": name,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, app.config["SECRET_KEY"], algorithm="HS256")

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if "Authorization" in request.headers:
            auth_header = request.headers["Authorization"]
            if auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]
        if not token:
            return jsonify({"error": "Authorization token missing"}), 401
        try:
            data = jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])
            request.current_user = data
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
        return f(*args, **kwargs)
    return decorated

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

# ==========================================================
# AUTHENTICATION ROUTES
# ==========================================================
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    name = data.get("name", "").strip()
    role = data.get("role", "candidate")

    if not email or not password or not name:
        return jsonify({"error": "Name, email, and password are required"}), 400
    if role not in ["recruiter", "candidate"]:
        return jsonify({"error": "Role must be 'recruiter' or 'candidate'"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
    if cursor.fetchone():
        conn.close()
        return jsonify({"error": "Email is already registered"}), 400

    pwd_hash = generate_password_hash(password)
    cursor.execute(
        "INSERT INTO users (email, password_hash, role, name) VALUES (?, ?, ?, ?)",
        (email, pwd_hash, role, name)
    )
    user_id = cursor.lastrowid

    cand_id = None
    if role == "candidate":
        cursor.execute(
            "INSERT INTO candidates (user_id, full_name, email, education_degree, experience_years) VALUES (?, ?, ?, ?, ?)",
            (user_id, name, email, "B.Tech", 0.0)
        )
        cand_id = cursor.lastrowid

    conn.commit()
    conn.close()

    token = create_token(user_id, email, role, name)
    return jsonify({
        "message": "Registration successful",
        "token": token,
        "user": {
            "id": user_id,
            "name": name,
            "email": email,
            "role": role,
            "candidate_id": cand_id
        }
    }), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
    user = cursor.fetchone()

    if not user or not check_password_hash(user["password_hash"], password):
        conn.close()
        return jsonify({"error": "Invalid email or password"}), 401

    cand_id = None
    if user["role"] == "candidate":
        cursor.execute("SELECT id FROM candidates WHERE user_id = ?", (user["id"],))
        cand_row = cursor.fetchone()
        if cand_row:
            cand_id = cand_row["id"]

    conn.close()

    token = create_token(user["id"], user["email"], user["role"], user["name"])
    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "candidate_id": cand_id
        }
    })

@app.route("/api/auth/me", methods=["GET"])
@token_required
def get_current_user():
    user_info = request.current_user
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id, email, role, name, created_at FROM users WHERE id = ?", (user_info["user_id"],))
    user = cursor.fetchone()
    if not user:
        conn.close()
        return jsonify({"error": "User not found"}), 404

    res = dict(user)
    if res["role"] == "candidate":
        cursor.execute("SELECT * FROM candidates WHERE user_id = ?", (user["id"],))
        cand = cursor.fetchone()
        if cand:
            res["candidate"] = dict(cand)
            res["candidate_id"] = cand["id"]
    conn.close()
    return jsonify({"user": res})

# ==========================================================
# JOB MANAGEMENT ROUTES
# ==========================================================
@app.route("/api/jobs", methods=["GET"])
def get_jobs():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT j.*, u.name as recruiter_name,
        (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applicant_count,
        (SELECT COUNT(*) FROM applications WHERE job_id = j.id AND status IN ('Eligible', 'Highly Eligible')) as eligible_count
        FROM jobs j
        JOIN users u ON j.recruiter_id = u.id
        ORDER BY j.created_at DESC
    """)
    jobs_rows = cursor.fetchall()
    jobs = []
    for row in jobs_rows:
        job = dict(row)
        cursor.execute("SELECT skill_name, is_required FROM job_skills WHERE job_id = ?", (job["id"],))
        skills = cursor.fetchall()
        job["required_skills"] = [s["skill_name"] for s in skills if s["is_required"] == 1]
        job["preferred_skills"] = [s["skill_name"] for s in skills if s["is_required"] == 0]
        jobs.append(job)

    conn.close()
    return jsonify({"jobs": jobs})

@app.route("/api/jobs/<int:job_id>", methods=["GET"])
def get_job(job_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT j.*, u.name as recruiter_name FROM jobs j JOIN users u ON j.recruiter_id = u.id WHERE j.id = ?", (job_id,))
    job_row = cursor.fetchone()
    if not job_row:
        conn.close()
        return jsonify({"error": "Job not found"}), 404

    job = dict(job_row)
    cursor.execute("SELECT skill_name, is_required FROM job_skills WHERE job_id = ?", (job["id"],))
    skills = cursor.fetchall()
    job["required_skills"] = [s["skill_name"] for s in skills if s["is_required"] == 1]
    job["preferred_skills"] = [s["skill_name"] for s in skills if s["is_required"] == 0]

    # Fetch Predicates & Logic Rules
    cursor.execute("SELECT * FROM predicates WHERE entity_type = 'job' AND entity_id = ?", (job_id,))
    job["predicates"] = [dict(p) for p in cursor.fetchall()]

    cursor.execute("SELECT * FROM logic_rules WHERE job_id = ?", (job_id,))
    job["logic_rules"] = [dict(r) for r in cursor.fetchall()]

    conn.close()
    return jsonify({"job": job})

@app.route("/api/jobs", methods=["POST"])
@token_required
def create_job():
    if request.current_user.get("role") != "recruiter":
        return jsonify({"error": "Only recruiters can create jobs"}), 403

    data = request.get_json() or {}
    title = data.get("title", "").strip()
    company = data.get("company", "").strip()
    description = data.get("description", "").strip()
    education_req = data.get("education_req", "B.Tech").strip()
    min_exp_years = float(data.get("min_exp_years", 1.0))
    required_skills = data.get("required_skills", [])
    preferred_skills = data.get("preferred_skills", [])

    if not title or not company:
        return jsonify({"error": "Title and company are required"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO jobs (recruiter_id, title, company, description, education_req, min_exp_years, is_active)
    VALUES (?, ?, ?, ?, ?, ?, 1)
    """, (request.current_user["user_id"], title, company, description, education_req, min_exp_years))
    job_id = cursor.lastrowid

    # Insert Skills
    for s in required_skills:
        if s.strip():
            cursor.execute("INSERT INTO job_skills (job_id, skill_name, is_required) VALUES (?, ?, 1)", (job_id, s.strip()))
    for s in preferred_skills:
        if s.strip():
            cursor.execute("INSERT INTO job_skills (job_id, skill_name, is_required) VALUES (?, ?, 0)", (job_id, s.strip()))

    # Auto-generate Predicates
    job_dict = {
        "id": job_id,
        "title": title,
        "education_req": education_req,
        "min_exp_years": min_exp_years,
        "required_skills": required_skills,
        "preferred_skills": preferred_skills
    }
    predicates = PredicateEngine.generate_job_predicates(job_dict)
    for p in predicates:
        cursor.execute("""
        INSERT INTO predicates (entity_type, entity_id, predicate_type, argument1, argument2, truth_value)
        VALUES (?, ?, ?, ?, ?, 1)
        """, ("job", job_id, p["predicate_type"], p["argument1"], p["argument2"]))

    # Insert Rules
    rules = [
        ("RequiredSkillsRule", f"∀s ∈ ReqSkills(Job{job_id}) [ HasSkill(x, s) ] → RequiredSkillsSatisfied(x, Job{job_id})", "All mandatory job skills must evaluate to TRUE."),
        ("EducationRule", f"HasDegree(x, d) ∧ (d ≥ {education_req}) → EducationSatisfied(x, Job{job_id})", "Candidate degree must meet or exceed minimum requirement."),
        ("ExperienceRule", f"HasExperience(x, y) ∧ (y ≥ {min_exp_years}) → ExperienceSatisfied(x, Job{job_id})", "Candidate experience must satisfy minimum threshold."),
        ("FinalEligibilityRule", f"RequiredSkillsSatisfied(x, Job{job_id}) ∧ EducationSatisfied(x, Job{job_id}) ∧ ExperienceSatisfied(x, Job{job_id}) → Eligible(x, Job{job_id})", "Overall eligibility conjunction.")
    ]
    for r_name, r_form, r_desc in rules:
        cursor.execute("""
        INSERT INTO logic_rules (job_id, rule_name, rule_formula, description)
        VALUES (?, ?, ?, ?)
        """, (job_id, r_name, r_form, r_desc))

    conn.commit()
    conn.close()

    return jsonify({"message": "Job created successfully", "job_id": job_id, "predicates": predicates}), 201

@app.route("/api/jobs/<int:job_id>", methods=["DELETE"])
@token_required
def delete_job(job_id):
    if request.current_user.get("role") != "recruiter":
        return jsonify({"error": "Unauthorized"}), 403
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM jobs WHERE id = ?", (job_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Job deleted successfully"})

@app.route("/api/jobs/<int:job_id>/status", methods=["PATCH"])
@token_required
def toggle_job_status(job_id):
    if request.current_user.get("role") != "recruiter":
        return jsonify({"error": "Unauthorized"}), 403
    data = request.get_json() or {}
    is_active = 1 if data.get("is_active", True) else 0
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE jobs SET is_active = ? WHERE id = ?", (is_active, job_id))
    conn.commit()
    conn.close()
    return jsonify({"message": "Job status updated", "is_active": is_active})

# ==========================================================
# CANDIDATE & RESUME UPLOAD ROUTES
# ==========================================================
@app.route("/api/candidates", methods=["GET"])
def get_candidates():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM candidates ORDER BY created_at DESC")
    cand_rows = cursor.fetchall()
    candidates = []
    for row in cand_rows:
        cand = dict(row)
        cursor.execute("SELECT skill_name FROM candidate_skills WHERE candidate_id = ?", (cand["id"],))
        cand["skills"] = [s["skill_name"] for s in cursor.fetchall()]
        cursor.execute("SELECT cert_name FROM candidate_certifications WHERE candidate_id = ?", (cand["id"],))
        cand["certifications"] = [c["cert_name"] for c in cursor.fetchall()]
        candidates.append(cand)
    conn.close()
    return jsonify({"candidates": candidates})

@app.route("/api/candidates/<int:candidate_id>", methods=["GET"])
def get_candidate(candidate_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM candidates WHERE id = ?", (candidate_id,))
    cand_row = cursor.fetchone()
    if not cand_row:
        conn.close()
        return jsonify({"error": "Candidate not found"}), 404

    cand = dict(cand_row)
    cursor.execute("SELECT skill_name FROM candidate_skills WHERE candidate_id = ?", (cand["id"],))
    cand["skills"] = [s["skill_name"] for s in cursor.fetchall()]
    cursor.execute("SELECT cert_name FROM candidate_certifications WHERE candidate_id = ?", (cand["id"],))
    cand["certifications"] = [c["cert_name"] for c in cursor.fetchall()]

    # Fetch Predicates
    cursor.execute("SELECT * FROM predicates WHERE entity_type = 'candidate' AND entity_id = ?", (candidate_id,))
    cand["predicates"] = [dict(p) for p in cursor.fetchall()]

    conn.close()
    return jsonify({"candidate": cand})

@app.route("/api/candidates/upload-resume", methods=["POST"])
@token_required
def upload_resume():
    """Extract candidate details from uploaded PDF or raw text, and generate logical facts."""
    user_info = request.current_user
    extracted_data = {}
    saved_filename = ""

    if "resume" in request.files:
        file = request.files["resume"]
        if file and allowed_file(file.filename):
            filename = secure_filename(f"{user_info['user_id']}_{file.filename}")
            filepath = os.path.join(app.config["UPLOAD_FOLDER"], filename)
            file.save(filepath)
            saved_filename = filename
            raw_text = extract_text_from_pdf(filepath)
            extracted_data = extract_candidate_info(raw_text, filename=file.filename)
        else:
            return jsonify({"error": "Invalid file format. Please upload a PDF file."}), 400
    elif request.is_json and "resume_text" in request.json:
        raw_text = request.json["resume_text"]
        extracted_data = extract_candidate_info(raw_text)
    else:
        return jsonify({"error": "No resume file or resume text provided"}), 400

    # Persist or update Candidate in database
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM candidates WHERE user_id = ?", (user_info["user_id"],))
    cand_row = cursor.fetchone()

    name = extracted_data.get("full_name") or user_info.get("name", "Candidate")
    email = extracted_data.get("email") or user_info.get("email")
    phone = extracted_data.get("phone", "+91 98765 43210")
    degree = extracted_data.get("education_degree", "B.Tech")
    exp = float(extracted_data.get("experience_years", 0.0))
    skills = extracted_data.get("skills", [])
    certs = extracted_data.get("certifications", [])
    raw_text = extracted_data.get("raw_resume_text", "")

    if cand_row:
        cand_id = cand_row["id"]
        cursor.execute("""
        UPDATE candidates SET full_name = ?, email = ?, phone = ?, education_degree = ?, experience_years = ?, raw_resume_text = ?, resume_filename = ?
        WHERE id = ?
        """, (name, email, phone, degree, exp, raw_text, saved_filename or "uploaded_resume.pdf", cand_id))
    else:
        cursor.execute("""
        INSERT INTO candidates (user_id, full_name, email, phone, education_degree, experience_years, raw_resume_text, resume_filename)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (user_info["user_id"], name, email, phone, degree, exp, raw_text, saved_filename or "uploaded_resume.pdf"))
        cand_id = cursor.lastrowid

    # Update Skills
    cursor.execute("DELETE FROM candidate_skills WHERE candidate_id = ?", (cand_id,))
    for s in skills:
        cursor.execute("INSERT OR IGNORE INTO candidate_skills (candidate_id, skill_name) VALUES (?, ?)", (cand_id, s))

    # Update Certs
    cursor.execute("DELETE FROM candidate_certifications WHERE candidate_id = ?", (cand_id,))
    for c in certs:
        cursor.execute("INSERT OR IGNORE INTO candidate_certifications (candidate_id, cert_name) VALUES (?, ?)", (cand_id, c))

    # Generate and Store Logical Predicates
    cand_dict = {
        "full_name": name,
        "skills": skills,
        "education_degree": degree,
        "experience_years": exp,
        "certifications": certs
    }
    predicates = PredicateEngine.generate_candidate_predicates(cand_dict)
    cursor.execute("DELETE FROM predicates WHERE entity_type = 'candidate' AND entity_id = ?", (cand_id,))
    for p in predicates:
        cursor.execute("""
        INSERT INTO predicates (entity_type, entity_id, predicate_type, argument1, argument2, truth_value)
        VALUES (?, ?, ?, ?, ?, 1)
        """, ("candidate", cand_id, p["predicate_type"], p["argument1"], p["argument2"]))

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Resume parsed and converted to logical predicates successfully",
        "candidate_id": cand_id,
        "extracted_info": cand_dict,
        "generated_predicates": predicates
    })

@app.route("/api/candidates/<int:candidate_id>", methods=["PUT"])
@token_required
def update_candidate(candidate_id):
    data = request.get_json() or {}
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM candidates WHERE id = ?", (candidate_id,))
    cand = cursor.fetchone()
    if not cand:
        conn.close()
        return jsonify({"error": "Candidate not found"}), 404

    full_name = data.get("full_name", cand["full_name"])
    education_degree = data.get("education_degree", cand["education_degree"])
    experience_years = float(data.get("experience_years", cand["experience_years"]))
    skills = data.get("skills", [])
    certs = data.get("certifications", [])

    cursor.execute("""
    UPDATE candidates SET full_name = ?, education_degree = ?, experience_years = ? WHERE id = ?
    """, (full_name, education_degree, experience_years, candidate_id))

    if skills:
        cursor.execute("DELETE FROM candidate_skills WHERE candidate_id = ?", (candidate_id,))
        for s in skills:
            cursor.execute("INSERT OR IGNORE INTO candidate_skills (candidate_id, skill_name) VALUES (?, ?)", (candidate_id, s))

    if certs:
        cursor.execute("DELETE FROM candidate_certifications WHERE candidate_id = ?", (candidate_id,))
        for c in certs:
            cursor.execute("INSERT OR IGNORE INTO candidate_certifications (candidate_id, cert_name) VALUES (?, ?)", (candidate_id, c))

    # Regenerate Predicates
    cand_dict = {
        "full_name": full_name,
        "skills": skills,
        "education_degree": education_degree,
        "experience_years": experience_years,
        "certifications": certs
    }
    predicates = PredicateEngine.generate_candidate_predicates(cand_dict)
    cursor.execute("DELETE FROM predicates WHERE entity_type = 'candidate' AND entity_id = ?", (candidate_id,))
    for p in predicates:
        cursor.execute("""
        INSERT INTO predicates (entity_type, entity_id, predicate_type, argument1, argument2, truth_value)
        VALUES (?, ?, ?, ?, ?, 1)
        """, ("candidate", candidate_id, p["predicate_type"], p["argument1"], p["argument2"]))

    conn.commit()
    conn.close()
    return jsonify({"message": "Profile updated and predicates refreshed", "predicates": predicates})

# ==========================================================
# APPLICATIONS & DISCRETE LOGIC MATCHING ROUTES
# ==========================================================
@app.route("/api/applications/apply", methods=["POST"])
@token_required
def apply_for_job():
    data = request.get_json() or {}
    job_id = data.get("job_id")
    candidate_id = data.get("candidate_id")

    if not candidate_id and request.current_user["role"] == "candidate":
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM candidates WHERE user_id = ?", (request.current_user["user_id"],))
        row = cursor.fetchone()
        if row:
            candidate_id = row["id"]
        conn.close()

    if not job_id or not candidate_id:
        return jsonify({"error": "job_id and candidate_id are required"}), 400

    try:
        match_data = match_candidate_to_job(candidate_id, job_id, save_to_db=True)
        return jsonify({
            "message": "Application evaluated using Predicate Logic engine",
            "match_result": match_data
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route("/api/applications", methods=["GET"])
def get_applications():
    job_id = request.args.get("job_id")
    candidate_id = request.args.get("candidate_id")

    conn = get_db()
    cursor = conn.cursor()
    query = """
    SELECT a.*, j.title as job_title, j.company as job_company, j.education_req, j.min_exp_years,
           c.full_name as candidate_name, c.email as candidate_email, c.education_degree as candidate_degree, c.experience_years as candidate_exp,
           m.match_score, m.eligibility_status, m.proof_trace_json, m.explanation_text, m.missing_predicates_json
    FROM applications a
    JOIN jobs j ON a.job_id = j.id
    JOIN candidates c ON a.candidate_id = c.id
    LEFT JOIN match_results m ON a.id = m.application_id
    WHERE 1=1
    """
    params = []
    if job_id:
        query += " AND a.job_id = ?"
        params.append(job_id)
    if candidate_id:
        query += " AND a.candidate_id = ?"
        params.append(candidate_id)

    query += " ORDER BY m.match_score DESC, a.applied_at DESC"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    apps = []
    for r in rows:
        app_item = dict(r)
        if app_item.get("proof_trace_json"):
            try:
                app_item["proof_steps"] = json.loads(app_item["proof_trace_json"])
            except:
                app_item["proof_steps"] = []
        if app_item.get("missing_predicates_json"):
            try:
                app_item["missing_predicates"] = json.loads(app_item["missing_predicates_json"])
            except:
                app_item["missing_predicates"] = []
        apps.append(app_item)

    conn.close()
    return jsonify({"applications": apps})

@app.route("/api/matching/evaluate/<int:job_id>/<int:candidate_id>", methods=["GET"])
def evaluate_matching(job_id, candidate_id):
    """Deep analysis endpoint: Why this candidate? Mathematical proof and set theory breakdown."""
    try:
        match_data = match_candidate_to_job(candidate_id, job_id, save_to_db=False)
        return jsonify(match_data)
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route("/api/matching/job-ranked/<int:job_id>", methods=["GET"])
def get_job_ranked_candidates(job_id):
    """Ranked leaderboard for a specific job with mathematical scoring breakdown."""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT a.*, c.full_name, c.email, c.education_degree, c.experience_years,
           m.match_score, m.eligibility_status, m.proof_trace_json, m.explanation_text, m.missing_predicates_json
    FROM applications a
    JOIN candidates c ON a.candidate_id = c.id
    JOIN match_results m ON a.id = m.application_id
    WHERE a.job_id = ?
    ORDER BY m.match_score DESC
    """, (job_id,))
    rows = cursor.fetchall()
    ranked = []
    for idx, r in enumerate(rows):
        item = dict(r)
        item["rank"] = idx + 1
        if item.get("missing_predicates_json"):
            try:
                item["missing_predicates"] = json.loads(item["missing_predicates_json"])
            except:
                item["missing_predicates"] = []
        ranked.append(item)
    conn.close()
    return jsonify({"ranked_candidates": ranked})

@app.route("/api/applications/<int:app_id>/status", methods=["PATCH"])
@token_required
def update_application_status(app_id):
    if request.current_user.get("role") != "recruiter":
        return jsonify({"error": "Unauthorized"}), 403
    data = request.get_json() or {}
    new_status = data.get("status")
    if new_status not in ["Pending", "Highly Eligible", "Eligible", "Partially Eligible", "Not Eligible", "Shortlisted", "Rejected"]:
        return jsonify({"error": "Invalid status"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE applications SET status = ? WHERE id = ?", (new_status, app_id))
    conn.commit()
    conn.close()
    return jsonify({"message": f"Status updated to {new_status}"})

# ==========================================================
# DISCRETE MATHEMATICS EXPLORER ROUTES
# ==========================================================
@app.route("/api/discrete-math/predicates", methods=["GET"])
def get_all_predicates():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM predicates ORDER BY entity_type, entity_id")
    rows = cursor.fetchall()
    preds = [dict(r) for r in rows]
    conn.close()
    return jsonify({"predicates": preds})

@app.route("/api/discrete-math/set-theory", methods=["GET"])
def get_set_theory():
    job_id = request.args.get("job_id", type=int)
    candidate_id = request.args.get("candidate_id", type=int)

    req_skills = []
    pref_skills = []
    cand_skills = []

    conn = get_db()
    cursor = conn.cursor()

    if job_id:
        cursor.execute("SELECT skill_name, is_required FROM job_skills WHERE job_id = ?", (job_id,))
        for r in cursor.fetchall():
            if r["is_required"] == 1:
                req_skills.append(r["skill_name"])
            else:
                pref_skills.append(r["skill_name"])
    else:
        req_skills = ["HTML", "CSS", "JavaScript", "Node.js"]
        pref_skills = ["React", "MongoDB"]

    if candidate_id:
        cursor.execute("SELECT skill_name FROM candidate_skills WHERE candidate_id = ?", (candidate_id,))
        cand_skills = [r["skill_name"] for r in cursor.fetchall()]
    else:
        cand_skills = ["HTML", "CSS", "JavaScript", "React", "Node.js"]

    conn.close()

    result = DiscreteMathEngine.calculate_set_theory(req_skills, cand_skills, pref_skills)
    return jsonify(result)

@app.route("/api/discrete-math/quantifiers", methods=["GET"])
def get_quantifiers():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM candidates")
    c_rows = cursor.fetchall()
    candidates = []
    for cr in c_rows:
        c = dict(cr)
        cursor.execute("SELECT skill_name FROM candidate_skills WHERE candidate_id = ?", (c["id"],))
        c["skills"] = [s["skill_name"] for s in cursor.fetchall()]
        cursor.execute("SELECT cert_name FROM candidate_certifications WHERE candidate_id = ?", (c["id"],))
        c["certifications"] = [cert["cert_name"] for cert in cursor.fetchall()]
        candidates.append(c)

    cursor.execute("SELECT * FROM jobs")
    j_rows = cursor.fetchall()
    jobs = []
    for jr in j_rows:
        j = dict(jr)
        cursor.execute("SELECT skill_name FROM job_skills WHERE job_id = ? AND is_required = 1", (j["id"],))
        j["required_skills"] = [s["skill_name"] for s in cursor.fetchall()]
        jobs.append(j)

    conn.close()

    quant_evals = DiscreteMathEngine.evaluate_quantifiers(candidates, jobs)
    return jsonify({"universe_size": len(candidates), "quantifiers": quant_evals})

@app.route("/api/discrete-math/relations-graph", methods=["GET"])
def get_relations_graph():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM candidates")
    c_rows = cursor.fetchall()
    candidates = []
    for cr in c_rows:
        c = dict(cr)
        cursor.execute("SELECT skill_name FROM candidate_skills WHERE candidate_id = ?", (c["id"],))
        c["skills"] = [s["skill_name"] for s in cursor.fetchall()]
        cursor.execute("SELECT job_id, status FROM applications WHERE candidate_id = ?", (c["id"],))
        c["applications"] = [dict(a) for a in cursor.fetchall()]
        candidates.append(c)

    cursor.execute("SELECT * FROM jobs")
    j_rows = cursor.fetchall()
    jobs = []
    for jr in j_rows:
        j = dict(jr)
        cursor.execute("SELECT skill_name FROM job_skills WHERE job_id = ? AND is_required = 1", (j["id"],))
        j["required_skills"] = [s["skill_name"] for s in cursor.fetchall()]
        jobs.append(j)

    conn.close()

    graph_data = DiscreteMathEngine.generate_relations_graph(candidates, jobs, [])
    return jsonify(graph_data)

@app.route("/api/discrete-math/truth-table", methods=["GET"])
def get_truth_table():
    formula = request.args.get("formula", "AND")
    result = DiscreteMathEngine.generate_truth_table(formula)
    return jsonify(result)

# ==========================================================
# REPORTS & RECRUITER ANALYTICS ROUTES
# ==========================================================
@app.route("/api/reports/recruiter-summary", methods=["GET"])
def get_recruiter_summary():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) as total_jobs FROM jobs")
    total_jobs = cursor.fetchone()["total_jobs"]

    cursor.execute("SELECT COUNT(*) as total_candidates FROM candidates")
    total_candidates = cursor.fetchone()["total_candidates"]

    cursor.execute("SELECT COUNT(*) as total_apps FROM applications")
    total_apps = cursor.fetchone()["total_apps"]

    cursor.execute("SELECT COUNT(*) as eligible_count FROM applications WHERE status IN ('Eligible', 'Highly Eligible')")
    eligible_count = cursor.fetchone()["eligible_count"]

    cursor.execute("SELECT COUNT(*) as partial_count FROM applications WHERE status = 'Partially Eligible'")
    partial_count = cursor.fetchone()["partial_count"]

    cursor.execute("SELECT COUNT(*) as not_eligible_count FROM applications WHERE status = 'Not Eligible'")
    not_eligible_count = cursor.fetchone()["not_eligible_count"]

    cursor.execute("SELECT COUNT(*) as shortlisted_count FROM applications WHERE status = 'Shortlisted'")
    shortlisted_count = cursor.fetchone()["shortlisted_count"]

    # Skill Frequency Distribution
    cursor.execute("""
    SELECT skill_name, COUNT(*) as count 
    FROM candidate_skills 
    GROUP BY skill_name 
    ORDER BY count DESC LIMIT 10
    """)
    top_skills = [dict(r) for r in cursor.fetchall()]

    # Education Distribution
    cursor.execute("""
    SELECT education_degree, COUNT(*) as count
    FROM candidates
    GROUP BY education_degree
    ORDER BY count DESC
    """)
    edu_dist = [dict(r) for r in cursor.fetchall()]

    # Recent Applications
    cursor.execute("""
    SELECT a.*, j.title as job_title, c.full_name as candidate_name, m.match_score, m.eligibility_status
    FROM applications a
    JOIN jobs j ON a.job_id = j.id
    JOIN candidates c ON a.candidate_id = c.id
    LEFT JOIN match_results m ON a.id = m.application_id
    ORDER BY a.applied_at DESC
    LIMIT 6
    """)
    recent_apps = [dict(r) for r in cursor.fetchall()]

    conn.close()

    return jsonify({
        "metrics": {
            "total_jobs": total_jobs,
            "total_candidates": total_candidates,
            "total_applications": total_apps,
            "eligible_candidates": eligible_count,
            "partially_eligible": partial_count,
            "not_eligible": not_eligible_count,
            "shortlisted_candidates": shortlisted_count,
            "logical_pass_rate": round((eligible_count / total_apps * 100) if total_apps > 0 else 0, 1)
        },
        "top_skills": top_skills,
        "education_distribution": edu_dist,
        "recent_applicants": recent_apps
    })

@app.route("/api/reports/job-report/<int:job_id>", methods=["GET"])
def get_job_report(job_id):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM jobs WHERE id = ?", (job_id,))
    job_row = cursor.fetchone()
    if not job_row:
        conn.close()
        return jsonify({"error": "Job not found"}), 404
    job = dict(job_row)

    cursor.execute("""
    SELECT a.*, c.full_name, c.email, c.education_degree, c.experience_years,
           m.match_score, m.eligibility_status, m.missing_predicates_json
    FROM applications a
    JOIN candidates c ON a.candidate_id = c.id
    LEFT JOIN match_results m ON a.id = m.application_id
    WHERE a.job_id = ?
    ORDER BY m.match_score DESC
    """, (job_id,))
    apps = [dict(r) for r in cursor.fetchall()]

    # Aggregate counts
    total = len(apps)
    eligible = sum(1 for a in apps if a.get("eligibility_status") in ["Eligible", "Highly Eligible"])
    partial = sum(1 for a in apps if a.get("eligibility_status") == "Partially Eligible")
    not_eligible = sum(1 for a in apps if a.get("eligibility_status") == "Not Eligible")

    conn.close()

    return jsonify({
        "job": job,
        "total_applicants": total,
        "eligible_count": eligible,
        "partial_count": partial,
        "not_eligible_count": not_eligible,
        "applicants": apps
    })

if __name__ == "__main__":
    init_db()
    port = int(os.environ.get("PORT", 5000))
    print(f"LogicMatch Backend listening on http://127.0.0.1:{port}")
    app.run(host="0.0.0.0", port=port, debug=True)
