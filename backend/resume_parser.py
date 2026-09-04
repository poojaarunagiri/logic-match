import re
import os
from pypdf import PdfReader

# Master taxonomy of skills
SKILLS_TAXONOMY = {
    # Frontend
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3", "sass", "scss", "tailwind", "tailwindcss", "bootstrap"],
    "JavaScript": ["javascript", "js", "ecmascript"],
    "TypeScript": ["typescript", "ts"],
    "React": ["react", "react.js", "reactjs"],
    "Vue": ["vue", "vue.js", "vuejs"],
    "Angular": ["angular", "angularjs"],
    "Next.js": ["next.js", "nextjs", "next"],
    "Redux": ["redux", "redux toolkit"],
    "Tailwind CSS": ["tailwind", "tailwindcss"],

    # Backend
    "Node.js": ["node.js", "nodejs", "node"],
    "Express": ["express", "express.js", "expressjs"],
    "Python": ["python", "python3"],
    "Flask": ["flask"],
    "Django": ["django"],
    "FastAPI": ["fastapi"],
    "Java": ["java", "j2ee"],
    "Spring Boot": ["spring boot", "spring-boot", "spring"],
    "C++": ["c++", "cpp"],
    "C#": ["c#", "csharp", ".net", "dotnet", "asp.net"],
    "PHP": ["php", "laravel"],
    "Go": ["golang", "go"],
    "Rust": ["rust"],

    # Databases
    "SQL": ["sql", "mysql", "postgresql", "postgres", "sqlite", "oracle", "sql server"],
    "MySQL": ["mysql"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MongoDB": ["mongodb", "mongo"],
    "Redis": ["redis"],
    "SQLite": ["sqlite", "sqlite3"],

    # Cloud & DevOps
    "AWS": ["aws", "amazon web services", "ec2", "s3", "lambda"],
    "Azure": ["azure", "microsoft azure"],
    "GCP": ["gcp", "google cloud", "google cloud platform"],
    "Docker": ["docker", "containerization"],
    "Kubernetes": ["kubernetes", "k8s"],
    "Git": ["git", "github", "gitlab"],
    "CI/CD": ["ci/cd", "cicd", "continuous integration", "jenkins", "github actions"],
    "Linux": ["linux", "ubuntu", "bash", "shell scripting"],

    # Data Science & AI
    "Machine Learning": ["machine learning", "ml", "supervised learning", "unsupervised learning"],
    "Deep Learning": ["deep learning", "neural networks", "cnn", "rnn"],
    "PyTorch": ["pytorch"],
    "TensorFlow": ["tensorflow", "keras"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "Scikit-Learn": ["scikit-learn", "sklearn"],
    "Data Analysis": ["data analysis", "data analytics", "data visualization", "eda"],
    "Power BI": ["power bi", "powerbi"],
    "Tableau": ["tableau"],

    # Core CS & Math
    "Discrete Mathematics": ["discrete mathematics", "discrete math", "predicate logic", "set theory"],
    "Data Structures": ["data structures", "dsa", "algorithms", "oop"],
    "REST APIs": ["rest api", "restful api", "rest apis", "restful", "api"],
    "GraphQL": ["graphql"],
}

# Degree patterns
DEGREE_PATTERNS = [
    (r"\b(Ph\.?D|Doctorate)\b", "Ph.D"),
    (r"\b(M\.?Tech|Master of Technology)\b", "M.Tech"),
    (r"\b(M\.?S|Master of Science)\b", "M.S"),
    (r"\b(M\.?C\.?A|Master of Computer Applications)\b", "MCA"),
    (r"\b(M\.?B\.?A)\b", "MBA"),
    (r"\b(B\.?Tech|Bachelor of Technology)\b", "B.Tech"),
    (r"\b(B\.?E|Bachelor of Engineering)\b", "B.E"),
    (r"\b(B\.?C\.?A|Bachelor of Computer Applications)\b", "BCA"),
    (r"\b(B\.?Sc|Bachelor of Science)\b", "B.Sc"),
    (r"\b(B\.?A|Bachelor of Arts)\b", "B.A"),
    (r"\b(Diploma)\b", "Diploma"),
]

# Certifications taxonomy
CERT_KEYWORDS = [
    "AWS Certified", "AWS Solutions Architect", "Azure Fundamentals", "Azure Developer",
    "Google Cloud Certified", "GCP Associate", "NPTEL", "Coursera", "HackerRank",
    "LeetCode", "Udemy", "Oracle Certified", "Cisco CCNA", "CompTIA", "Kubernetes CKA",
    "Postman API", "Meta Front-End", "Google Data Analytics", "Scrum Master"
]

def extract_text_from_pdf(pdf_path: str) -> str:
    """Extract raw text from PDF file."""
    if not os.path.exists(pdf_path):
        return ""
    try:
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
        return text.strip()
    except Exception as e:
        print(f"Error extracting text from PDF {pdf_path}: {e}")
        return ""

def extract_candidate_info(raw_text: str, filename: str = "") -> dict:
    """Parse candidate information from raw resume text using rule-based and regex extraction."""
    text_lower = raw_text.lower()

    # 1. Email Extraction
    email_match = re.search(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+", raw_text)
    email = email_match.group(0) if email_match else ""

    # 2. Phone Extraction
    phone_match = re.search(r"(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}", raw_text)
    phone = phone_match.group(0).strip() if phone_match else ""

    # 3. Name Extraction
    name = ""
    lines = [line.strip() for line in raw_text.splitlines() if line.strip()]
    if lines:
        for line in lines[:5]:
            # Look for line with 2-4 words, alphabetic, not an email or address
            if not re.search(r"[@|:|http|www|\d{5,}]", line) and 1 <= len(line.split()) <= 4 and len(line) < 35:
                name = line.title()
                break
    if not name:
        if email:
            prefix = email.split("@")[0]
            name = re.sub(r"[0-9_.]+", " ", prefix).strip().title()
        elif filename:
            name = os.path.splitext(filename)[0].replace("_", " ").replace("-", " ").title()
        else:
            name = "Candidate"

    # 4. Skills Extraction
    extracted_skills = []
    for standard_skill, aliases in SKILLS_TAXONOMY.items():
        for alias in aliases:
            # Word boundary regex search
            escaped_alias = re.escape(alias)
            # Handle special symbols like C++, C#, .NET
            if alias in ["c++", "c#", ".net", "next.js", "node.js", "ci/cd"]:
                pattern = rf"(?:^|\s|[,;/|•\-]){escaped_alias}(?:$|\s|[,;/|•\-])"
            else:
                pattern = rf"\b{escaped_alias}\b"
            
            if re.search(pattern, text_lower):
                if standard_skill not in extracted_skills:
                    extracted_skills.append(standard_skill)
                break

    # 5. Education / Degree Extraction
    detected_degree = "B.Tech" # default fallback for standard tech applicants
    for pattern, deg_name in DEGREE_PATTERNS:
        if re.search(pattern, raw_text, re.IGNORECASE):
            detected_degree = deg_name
            break

    # 6. Experience Years Extraction
    detected_exp = 0.0
    # Search for explicit patterns like "3 years of experience", "2.5 yrs experience", "Experience: 4 years"
    exp_matches = re.findall(r"(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:experience|exp)", text_lower)
    if exp_matches:
        try:
            detected_exp = max([float(m) for m in exp_matches])
        except ValueError:
            detected_exp = 1.0
    else:
        # Check for year ranges like 2020-2023, 2021 to Present
        year_ranges = re.findall(r"(20\d\d)\s*(?:-|–|to)\s*(20\d\d|present|current)", text_lower)
        if year_ranges:
            total_calc = 0.0
            for start_yr, end_yr in year_ranges:
                start = int(start_yr)
                end = 2026 if ("present" in end_yr or "current" in end_yr) else int(end_yr)
                diff = max(0, end - start)
                total_calc += diff
            detected_exp = min(total_calc, 15.0) # cap at reasonable range
        else:
            # Check for general "X years"
            gen_match = re.search(r"(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:years?|yrs?)", text_lower)
            if gen_match:
                try:
                    val = float(gen_match.group(1))
                    if 0 <= val <= 30:
                        detected_exp = val
                except ValueError:
                    detected_exp = 1.0

    # 7. Certifications Extraction
    extracted_certs = []
    for cert in CERT_KEYWORDS:
        if re.search(rf"\b{re.escape(cert.lower())}\b", text_lower):
            extracted_certs.append(cert)

    return {
        "full_name": name,
        "email": email or f"{name.lower().replace(' ', '.')}@example.com",
        "phone": phone or "+91 98765 43210",
        "education_degree": detected_degree,
        "experience_years": float(detected_exp),
        "skills": extracted_skills,
        "certifications": extracted_certs,
        "raw_resume_text": raw_text
    }
