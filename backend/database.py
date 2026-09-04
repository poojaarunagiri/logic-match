import sqlite3
import os
import json
import shutil
from pathlib import Path

if os.environ.get('VERCEL'):
    TMP_DB = '/tmp/logicmatch.db'
    ORIG_DB = os.path.join(os.path.dirname(__file__), 'logicmatch.db')
    if not os.path.exists(TMP_DB) and os.path.exists(ORIG_DB):
        shutil.copy2(ORIG_DB, TMP_DB)
    DB_FILE = TMP_DB
else:
    DB_FILE = os.environ.get('SQLITE_DB_PATH', os.path.join(os.path.dirname(__file__), 'logicmatch.db'))

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # Users Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('recruiter', 'candidate')),
        name TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Jobs Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        recruiter_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        description TEXT,
        education_req TEXT NOT NULL DEFAULT 'B.Tech',
        min_exp_years REAL NOT NULL DEFAULT 1.0,
        is_active INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (recruiter_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """)

    # Job Skills Table (Required vs Preferred)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS job_skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id INTEGER NOT NULL,
        skill_name TEXT NOT NULL,
        is_required INTEGER DEFAULT 1,
        FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
    """)

    # Job Certifications Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS job_certifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id INTEGER NOT NULL,
        cert_name TEXT NOT NULL,
        is_required INTEGER DEFAULT 0,
        FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
    """)

    # Candidates Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS candidates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        education_degree TEXT NOT NULL DEFAULT 'B.Tech',
        experience_years REAL NOT NULL DEFAULT 0.0,
        raw_resume_text TEXT,
        resume_filename TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """)

    # Candidate Skills Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS candidate_skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        candidate_id INTEGER NOT NULL,
        skill_name TEXT NOT NULL,
        FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE,
        UNIQUE(candidate_id, skill_name)
    )
    """)

    # Candidate Certifications Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS candidate_certifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        candidate_id INTEGER NOT NULL,
        cert_name TEXT NOT NULL,
        FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE,
        UNIQUE(candidate_id, cert_name)
    )
    """)

    # Stored Generated Predicates Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS predicates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entity_type TEXT NOT NULL CHECK(entity_type IN ('job', 'candidate')),
        entity_id INTEGER NOT NULL,
        predicate_type TEXT NOT NULL,
        argument1 TEXT NOT NULL,
        argument2 TEXT,
        truth_value INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Logic Rules Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS logic_rules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id INTEGER,
        rule_name TEXT NOT NULL,
        rule_formula TEXT NOT NULL,
        description TEXT,
        FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
    """)

    # Applications Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id INTEGER NOT NULL,
        candidate_id INTEGER NOT NULL,
        status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'Highly Eligible', 'Eligible', 'Partially Eligible', 'Not Eligible', 'Shortlisted', 'Rejected')),
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
        FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE,
        UNIQUE(job_id, candidate_id)
    )
    """)

    # Match Results Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS match_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        application_id INTEGER UNIQUE NOT NULL,
        job_id INTEGER NOT NULL,
        candidate_id INTEGER NOT NULL,
        eligibility_status TEXT NOT NULL,
        match_score REAL NOT NULL,
        required_passed INTEGER DEFAULT 0,
        preferred_passed INTEGER DEFAULT 0,
        proof_trace_json TEXT NOT NULL,
        explanation_text TEXT NOT NULL,
        missing_predicates_json TEXT NOT NULL,
        evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
        FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
        FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
    )
    """)

    conn.commit()
    conn.close()
    print("Database initialized successfully.")

if __name__ == "__main__":
    init_db()
