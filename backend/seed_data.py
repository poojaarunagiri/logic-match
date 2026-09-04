import os
import json
from werkzeug.security import generate_password_hash
from database import init_db, get_db
from predicate_engine import PredicateEngine
from matcher import match_candidate_to_job

def seed():
    init_db()
    conn = get_db()
    cursor = conn.cursor()

    print("Clearing existing data for clean seed...")
    cursor.execute("DELETE FROM match_results")
    cursor.execute("DELETE FROM applications")
    cursor.execute("DELETE FROM logic_rules")
    cursor.execute("DELETE FROM predicates")
    cursor.execute("DELETE FROM candidate_certifications")
    cursor.execute("DELETE FROM candidate_skills")
    cursor.execute("DELETE FROM candidates")
    cursor.execute("DELETE FROM job_certifications")
    cursor.execute("DELETE FROM job_skills")
    cursor.execute("DELETE FROM jobs")
    cursor.execute("DELETE FROM users")
    conn.commit()

    hashed_admin = generate_password_hash("admin123")
    hashed_cand = generate_password_hash("candidate123")

    # 1. Create Recruiter User
    cursor.execute(
        "INSERT INTO users (email, password_hash, role, name) VALUES (?, ?, ?, ?)",
        ("recruiter@logicmatch.edu", hashed_admin, "recruiter", "Dr. Alan Turing")
    )
    recruiter_id = cursor.lastrowid

    # 2. Create Candidate Users & Profiles
    candidates_raw = [
        {
            "name": "Pooja",
            "email": "pooja@logicmatch.edu",
            "phone": "+91 98450 11223",
            "degree": "B.Tech",
            "exp": 2.0,
            "skills": ["HTML", "CSS", "JavaScript", "React", "Node.js", "MongoDB"],
            "certs": ["NPTEL", "Meta Front-End"],
            "resume_text": "Pooja - Full Stack Software Developer with 2 years of experience in JavaScript, React, Node.js, MongoDB, HTML, and CSS. Certified in NPTEL Discrete Mathematics and Meta Front-End Specialization."
        },
        {
            "name": "Arun",
            "email": "arun@logicmatch.edu",
            "phone": "+91 98450 22334",
            "degree": "B.E",
            "exp": 1.5,
            "skills": ["HTML", "CSS", "JavaScript", "React", "Git", "Tailwind CSS"],
            "certs": ["HackerRank"],
            "resume_text": "Arun - Frontend Developer with 1.5 years experience in building modern UI with React, JavaScript, HTML5, CSS3, and Tailwind. HackerRank certified problem solver."
        },
        {
            "name": "Priya",
            "email": "priya@logicmatch.edu",
            "phone": "+91 98450 33445",
            "degree": "M.Tech",
            "exp": 2.5,
            "skills": ["Python", "SQL", "Pandas", "NumPy", "Data Analysis", "Tableau", "Machine Learning"],
            "certs": ["Google Data Analytics", "NPTEL"],
            "resume_text": "Priya - Data Analyst & Analytics Engineer with M.Tech and 2.5 years experience in Python, SQL, Pandas, NumPy, Tableau and Data Analysis. Certified by Google and NPTEL."
        },
        {
            "name": "Ravi",
            "email": "ravi@logicmatch.edu",
            "phone": "+91 98450 44556",
            "degree": "B.Tech",
            "exp": 1.0,
            "skills": ["JavaScript", "React", "HTML", "CSS", "Git"],
            "certs": ["Coursera"],
            "resume_text": "Ravi - Frontend Developer. 1 year of experience building interfaces using JavaScript, React, HTML, and CSS. Looking to expand into full stack development."
        },
        {
            "name": "Ananya",
            "email": "ananya@logicmatch.edu",
            "phone": "+91 98450 55667",
            "degree": "MCA",
            "exp": 3.0,
            "skills": ["Python", "Django", "PostgreSQL", "Docker", "REST APIs", "Git", "Redis"],
            "certs": ["AWS Certified"],
            "resume_text": "Ananya - Senior Backend Engineer with 3 years experience architecting backend systems with Python, Django, PostgreSQL, Docker, and REST APIs. AWS Certified Developer."
        },
        {
            "name": "Vikram",
            "email": "vikram@logicmatch.edu",
            "phone": "+91 98450 66778",
            "degree": "BCA",
            "exp": 0.5,
            "skills": ["HTML", "CSS", "JavaScript", "Node.js"],
            "certs": ["Udemy"],
            "resume_text": "Vikram - Junior Developer with 0.5 years experience in HTML, CSS, JavaScript, and Node.js."
        },
        {
            "name": "Sneha",
            "email": "sneha@logicmatch.edu",
            "phone": "+91 98450 77889",
            "degree": "B.Tech",
            "exp": 4.0,
            "skills": ["Python", "Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Git"],
            "certs": ["Kubernetes CKA", "AWS Solutions Architect"],
            "resume_text": "Sneha - Cloud DevOps Engineer with 4 years experience in Docker, Kubernetes, AWS, CI/CD pipelines, Linux and Python scripting."
        },
        {
            "name": "Rahul",
            "email": "rahul@logicmatch.edu",
            "phone": "+91 98450 88990",
            "degree": "B.Tech",
            "exp": 2.0,
            "skills": ["Java", "Spring Boot", "MySQL", "REST APIs", "Git"],
            "certs": ["Oracle Certified"],
            "resume_text": "Rahul - Java Backend Developer with 2 years experience building enterprise APIs using Java, Spring Boot, MySQL, and REST APIs."
        }
    ]

    candidate_ids = []
    for cand in candidates_raw:
        cursor.execute(
            "INSERT INTO users (email, password_hash, role, name) VALUES (?, ?, ?, ?)",
            (cand["email"], hashed_cand, "candidate", cand["name"])
        )
        u_id = cursor.lastrowid

        cursor.execute("""
        INSERT INTO candidates (user_id, full_name, email, phone, education_degree, experience_years, raw_resume_text, resume_filename)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (u_id, cand["name"], cand["email"], cand["phone"], cand["degree"], cand["exp"], cand["resume_text"], f"{cand['name'].lower()}_resume.pdf"))
        c_id = cursor.lastrowid
        candidate_ids.append(c_id)

        for s in cand["skills"]:
            cursor.execute("INSERT INTO candidate_skills (candidate_id, skill_name) VALUES (?, ?)", (c_id, s))
        
        for cert in cand["certs"]:
            cursor.execute("INSERT INTO candidate_certifications (candidate_id, cert_name) VALUES (?, ?)", (c_id, cert))

        # Store Generated Predicates in predicates table
        cand_dict = {
            "full_name": cand["name"],
            "skills": cand["skills"],
            "education_degree": cand["degree"],
            "experience_years": cand["exp"],
            "certifications": cand["certs"]
        }
        cand_preds = PredicateEngine.generate_candidate_predicates(cand_dict)
        for p in cand_preds:
            cursor.execute("""
            INSERT INTO predicates (entity_type, entity_id, predicate_type, argument1, argument2, truth_value)
            VALUES (?, ?, ?, ?, ?, ?)
            """, ("candidate", c_id, p["predicate_type"], p["argument1"], p["argument2"], 1))

    # 3. Create Sample Jobs
    jobs_raw = [
        {
            "title": "Full Stack Developer",
            "company": "Nexus Innovations",
            "description": "Seeking an agile Full Stack Developer capable of building scalable web applications with HTML, CSS, JavaScript, and Node.js. Experience with React and MongoDB is preferred.",
            "education_req": "B.Tech",
            "min_exp_years": 1.0,
            "required_skills": ["HTML", "CSS", "JavaScript", "Node.js"],
            "preferred_skills": ["React", "MongoDB"]
        },
        {
            "title": "Frontend React Developer",
            "company": "PixelCraft Labs",
            "description": "Join our creative team to architect high-performance frontend interfaces using modern React, JavaScript, HTML5, and CSS.",
            "education_req": "B.Tech",
            "min_exp_years": 1.0,
            "required_skills": ["HTML", "CSS", "JavaScript", "React"],
            "preferred_skills": ["TypeScript", "Tailwind CSS", "Git"]
        },
        {
            "title": "Python Backend Engineer",
            "company": "CloudScale Systems",
            "description": "Design secure, resilient REST microservices using Python, PostgreSQL, and Docker containerization.",
            "education_req": "B.Tech",
            "min_exp_years": 2.0,
            "required_skills": ["Python", "REST APIs", "PostgreSQL", "Docker"],
            "preferred_skills": ["Django", "Redis", "Git"]
        },
        {
            "title": "Data Analyst",
            "company": "InsightMetrics AI",
            "description": "Transform complex datasets into actionable business intelligence using Python, SQL, Pandas, and exploratory data analysis.",
            "education_req": "B.Tech",
            "min_exp_years": 1.0,
            "required_skills": ["Python", "SQL", "Pandas", "Data Analysis"],
            "preferred_skills": ["Tableau", "Machine Learning"]
        }
    ]

    job_ids = []
    for job in jobs_raw:
        cursor.execute("""
        INSERT INTO jobs (recruiter_id, title, company, description, education_req, min_exp_years, is_active)
        VALUES (?, ?, ?, ?, ?, ?, 1)
        """, (recruiter_id, job["title"], job["company"], job["description"], job["education_req"], job["min_exp_years"]))
        j_id = cursor.lastrowid
        job_ids.append(j_id)

        for s in job["required_skills"]:
            cursor.execute("INSERT INTO job_skills (job_id, skill_name, is_required) VALUES (?, ?, 1)", (j_id, s))
        for s in job["preferred_skills"]:
            cursor.execute("INSERT INTO job_skills (job_id, skill_name, is_required) VALUES (?, ?, 0)", (j_id, s))

        # Store Generated Job Predicates
        job_dict = {
            "id": j_id,
            "title": job["title"],
            "education_req": job["education_req"],
            "min_exp_years": job["min_exp_years"],
            "required_skills": job["required_skills"],
            "preferred_skills": job["preferred_skills"]
        }
        job_preds = PredicateEngine.generate_job_predicates(job_dict)
        for p in job_preds:
            cursor.execute("""
            INSERT INTO predicates (entity_type, entity_id, predicate_type, argument1, argument2, truth_value)
            VALUES (?, ?, ?, ?, ?, ?)
            """, ("job", j_id, p["predicate_type"], p["argument1"], p["argument2"], 1))

        # Store Default Logic Rules
        rules = [
            ("RequiredSkillsRule", f"∀s ∈ ReqSkills(Job{j_id}) [ HasSkill(x, s) ] → RequiredSkillsSatisfied(x, Job{j_id})", "All mandatory job skills must evaluate to TRUE."),
            ("EducationRule", f"HasDegree(x, d) ∧ (d ≥ {job['education_req']}) → EducationSatisfied(x, Job{j_id})", "Candidate degree must meet or exceed minimum requirement."),
            ("ExperienceRule", f"HasExperience(x, y) ∧ (y ≥ {job['min_exp_years']}) → ExperienceSatisfied(x, Job{j_id})", "Candidate experience must satisfy minimum threshold."),
            ("FinalEligibilityRule", f"RequiredSkillsSatisfied(x, Job{j_id}) ∧ EducationSatisfied(x, Job{j_id}) ∧ ExperienceSatisfied(x, Job{j_id}) → Eligible(x, Job{j_id})", "Overall eligibility is the logical conjunction of all primary conditions.")
        ]
        for r_name, r_form, r_desc in rules:
            cursor.execute("""
            INSERT INTO logic_rules (job_id, rule_name, rule_formula, description)
            VALUES (?, ?, ?, ?)
            """, (j_id, r_name, r_form, r_desc))

    conn.commit()
    conn.close()

    # 4. Run Matcher to evaluate candidates against Job 1 (Full Stack Developer) and other jobs
    print("Evaluating sample applications and generating Discrete Math proofs...")
    # Evaluate all candidates for Job 1 (Full Stack Developer)
    for c_id in candidate_ids:
        match_candidate_to_job(c_id, job_ids[0], save_to_db=True)
    
    # Also evaluate relevant candidates for Job 2 (Frontend)
    match_candidate_to_job(candidate_ids[0], job_ids[1], save_to_db=True) # Pooja
    match_candidate_to_job(candidate_ids[1], job_ids[1], save_to_db=True) # Arun
    match_candidate_to_job(candidate_ids[3], job_ids[1], save_to_db=True) # Ravi

    # Evaluate for Job 3 (Backend)
    match_candidate_to_job(candidate_ids[4], job_ids[2], save_to_db=True) # Ananya
    match_candidate_to_job(candidate_ids[6], job_ids[2], save_to_db=True) # Sneha

    # Evaluate for Job 4 (Data Analyst)
    match_candidate_to_job(candidate_ids[2], job_ids[3], save_to_db=True) # Priya

    print("Seed complete! Database populated with rich Discrete Mathematics data.")

if __name__ == "__main__":
    seed()
