# LogicMatch — Predicate Logic-Based Resume Screening System for Job Applicant Matching

> **Discrete Mathematics Capstone Project**  
> *"Mathematical Logic for Smarter, Transparent, and Fully Explainable Job Applicant Matching"*

---

## 📌 Project Overview

**LogicMatch** is an academic-grade, full-stack web application developed for the **Discrete Mathematics Capstone Project**. Unlike conventional applicant tracking systems that rely on black-box scoring or paid third-party APIs, LogicMatch uses **First-Order Predicate Calculus, Set Theory, Binary Relations, Quantifiers, and Rule-Based Inference** as its core decision-making and ranking engine.

Every matching decision made by LogicMatch is **mathematically proven and fully explainable**.

```
Job Requirements + Candidate Resume
       ↓
Information Extraction (PDF / NLP Tokenization)
       ↓
Predicate Generation (HasSkill(x, s), HasDegree(x, d), HasExperience(x, y))
       ↓
Logic Evaluation (P ∧ Q ∧ R ∧ S ∧ T ∧ U)
       ↓
Discrete Set Matching (R ∩ C, R \ C, Jaccard Index)
       ↓
Candidate Ranking & Formal Proof Trace (Modus Ponens: P, P→Q ⊢ Q)
       ↓
"Why This Candidate?" Proof / Root-Cause Rejection Explanation (¬P)
```

---

## 🔬 Discrete Mathematics Concepts Implemented

| Discrete Math Pillar | Implementation in LogicMatch | Practical Application |
| :--- | :--- | :--- |
| **1. Predicate Logic** | `HasSkill(c, s)`, `HasDegree(c, d)`, `HasExperience(c, y)`, `RequiredSkill(j, s)` | Converts unstructured resume text and job criteria into propositional logic facts. |
| **2. Logical Operators** | $\land$ (Conjunction), $\lor$ (Disjunction), $\neg$ (Negation), $\rightarrow$ (Implication), $\leftrightarrow$ (Equivalence) | Evaluates multi-criteria requirement formulas. |
| **3. Universal Quantifier ($\forall x$)** | $\forall s \in \text{ReqSkills}(j) [\text{HasSkill}(c, s)]$ and $\forall x [\text{React}(x) \rightarrow \text{JavaScript}(x)]$ | Validates that *all* mandatory skills are present or tests global properties across the applicant pool. |
| **4. Existential Quantifier ($\exists x$)** | $\exists x [\text{Applicant}(x) \land \text{Eligible}(x, j)]$ | Discovers qualifying candidates (witnesses) within the database universe. |
| **5. Set Theory & Venn Overlaps** | $R$ (Required), $C$ (Candidate), $P$ (Preferred), $R \cap C$, $R \setminus C$, $C \setminus (R \cup P)$, $R \subseteq C$ | Computes satisfied skill sets, missing skill sets, and subset inclusion. |
| **6. Jaccard Similarity Index** | $J(R, C) = \frac{\|R \cap C\|}{\|R \cup C\|}$ | Calculates normalized skill overlap percentage. |
| **7. Binary Relations & Graphs** | $R_1 \subseteq C \times S$ (hasSkill), $R_2 \subseteq J \times S$ (requiresSkill), $R_3 \subseteq C \times J$ (appliesFor) | Visualizes bipartite and tripartite entity-relationship networks. |
| **8. Truth Tables** | Generates $2^n$-row truth tables with valuation rows for compound propositions. | Interactive playground classifying formulas as Tautologies, Contingencies, or Contradictions. |
| **9. Formal Inference Rules** | Modus Ponens: $P, P \rightarrow Q \vdash Q$, Conjunction Introduction ($P, Q \vdash P \land Q$) | Produces step-by-step mathematical proofs in the signature "Why This Candidate?" analysis. |
| **10. Rejection Negation Analysis** | Formal identification of failed predicates: $\neg \text{HasSkill}(c, \text{NodeJS})$ | Pinpoints exact root cause of rejection with mathematical clarity. |

---

## 🛠️ Technology Stack

- **Frontend**:
  - React 18 + JavaScript (ES6+)
  - Tailwind CSS + Custom Mathematical Typography
  - Lucide React (Icons)
  - Canvas Confetti (Celebration animation on eligibility)
  - Vite 6 Build Tool

- **Backend**:
  - Python 3 (3.10 - 3.13+)
  - Flask + Flask-CORS
  - `pypdf` (Local PDF text extraction, zero paid APIs)
  - Werkzeug (Password hashing & security)
  - PyJWT (Token-based authentication)

- **Database**:
  - SQLite3 (`logicmatch.db`) with foreign key constraints and relational schema.

---

## 📂 Project Structure

```
LogicMatch/
├── backend/
│   ├── app.py                 # Flask REST API endpoints (Auth, Jobs, Candidates, Proofs, Reports)
│   ├── database.py            # SQLite schema initialization and connection handlers
│   ├── discrete_math.py       # Set theory, Relations graph, Quantifiers, and Truth Table generators
│   ├── matcher.py             # Match orchestrator & proof persistence
│   ├── predicate_engine.py    # First-Order Logic Engine, AST valuations, & Modus Ponens proof tracer
│   ├── resume_parser.py       # Local PDF text extractor & entity recognition taxonomy
│   ├── seed_data.py           # Pre-seeds sample jobs, candidates, facts, and proofs
│   ├── uploads/               # Local PDF resume storage
│   └── requirements.txt       # Python dependencies
│
├── frontend/
│   ├── index.html             # HTML entry point with math fonts
│   ├── package.json           # React dependencies and scripts
│   ├── vite.config.js         # Vite configuration with API proxy to port 5000
│   ├── tailwind.config.js     # Custom academic color themes
│   └── src/
│       ├── main.jsx           # React root
│       ├── App.jsx            # Master router for all 17 pages
│       ├── index.css          # Tailwind directives & glassmorphism styling
│       ├── context/
│       │   └── AuthContext.jsx # Authentication state & 1-click test switcher
│       ├── services/
│       │   └── api.js         # Centralized API client
│       ├── components/
│       │   ├── Navbar.jsx     # Top branding, role badge, & 1-click demo switcher
│       │   ├── Sidebar.jsx    # Role-based dashboard sidebar
│       │   ├── ProofCard.jsx  # Mathematical proof trace renderer
│       │   ├── VennDiagram.jsx # Interactive 2-set Venn Diagram (R ∩ C, R \ C)
│       │   ├── RelationGraph.jsx # Interactive Binary Relations network
│       │   └── TruthTableViewer.jsx # Interactive Boolean truth table tool
│       └── pages/
│           ├── HomePage.jsx             # Public landing page with 6-step pipeline
│           ├── LoginPage.jsx            # Sign In with role switch & demo logins
│           ├── RegisterPage.jsx         # User registration
│           ├── RecruiterDashboard.jsx   # Metrics, applicant table, skill distributions
│           ├── CreateJobPage.jsx        # Job form with Live Real-Time Predicate Preview
│           ├── ManageJobsPage.jsx       # Job list & logic rule inspector modal
│           ├── ApplicantsPage.jsx       # Filterable candidate list & evaluation stream
│           ├── CandidateAnalysisPage.jsx # "Why This Candidate?" proof & ¬P rejection root cause
│           ├── MatchingResultsPage.jsx  # Transparent candidate ranking leaderboard
│           ├── PredicateExplorerPage.jsx # Full Discrete Math Capstone Playground (5 tabs)
│           ├── ReportsPage.jsx          # Recruitment analytics & print-ready audit report
│           ├── CandidateDashboard.jsx   # Candidate overview & recommended jobs
│           ├── CandidateProfilePage.jsx # Profile facts & registered predicates
│           ├── ResumeUploadPage.jsx     # PDF drag-and-drop upload & instant fact extractor
│           ├── AvailableJobsPage.jsx    # Browse jobs & Live Match Compatibility Simulator
│           ├── MyApplicationsPage.jsx   # Candidate application tracker
│           └── MyMatchResultsPage.jsx   # Candidate personalized explainable proof
│
└── README.md
```

---

## 🚀 Installation & Running Instructions

### 1. Prerequisites
- **Python 3.10+** (with pip)
- **Node.js v18+** (with npm)

---

### 2. Backend Setup (Flask API)

Open a terminal and navigate to the `backend/` directory:

```bash
cd backend
```

Install Python dependencies:
```bash
pip install -r requirements.txt
```

Initialize the database and seed it with realistic jobs and candidates:
```bash
python seed_data.py
```

Start the Flask backend server (runs on `http://127.0.0.1:5000`):
```bash
python app.py
```

---

### 3. Frontend Setup (React + Vite)

Open a second terminal and navigate to the `frontend/` directory:

```bash
cd frontend
```

Install npm dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```

Open your browser and navigate to:
👉 **`http://localhost:5173`**

---

## 🔑 Sample Test Accounts & Demo Credentials

LogicMatch includes a **1-Click Test Switcher** directly in the top navigation bar, allowing instant switching between recruiter and diverse candidate profiles without typing passwords:

| User | Email | Password | Role | Test Scenario / Outcome |
| :--- | :--- | :--- | :--- | :--- |
| **Dr. Alan Turing** | `recruiter@logicmatch.edu` | `admin123` | Recruiter | Full recruiter dashboard, job creator, analytics, proof inspector |
| **Pooja** | `pooja@logicmatch.edu` | `candidate123` | Candidate | **96% Highly Eligible** — All required ($HTML, CSS, JS, Node.js$) and preferred ($React, MongoDB$) satisfied. |
| **Arun** | `arun@logicmatch.edu` | `candidate123` | Candidate | **89% Eligible** — All core frontend competencies satisfied. |
| **Priya** | `priya@logicmatch.edu` | `candidate123` | Candidate | **78% Partially Eligible** — M.Tech with strong Python & SQL analytics profile. |
| **Ravi** | `ravi@logicmatch.edu` | `candidate123` | Candidate | **52% Not Eligible (¬NodeJS)** — Tests formal rejection proof: $\neg \text{HasSkill}(\text{Ravi}, \text{NodeJS})$. |
| **Vikram** | `vikram@logicmatch.edu` | `candidate123` | Candidate | **48% Not Eligible (¬Exp)** — Tests experience threshold: $\text{Exp}(0.5) < \text{MinExp}(1.0)$. |

---

## 🧪 Mathematical Proof & Matching Example

### Job Requirements ($Job_1$: Full Stack Developer)
- Required Skills: $\text{HTML}, \text{CSS}, \text{JavaScript}, \text{Node.js}$
- Required Education: $\text{B.Tech}$
- Required Experience: $\ge 1.0\text{ Year}$

### Candidate Profile ($Pooja$)
- Skills: $\text{HTML}, \text{CSS}, \text{JavaScript}, \text{React}, \text{Node.js}, \text{MongoDB}$
- Education: $\text{B.Tech}$
- Experience: $2.0\text{ Years}$

### Valuation Matrix:
$$P : \text{HasSkill}(Pooja, \text{HTML}) = \text{TRUE}$$
$$Q : \text{HasSkill}(Pooja, \text{CSS}) = \text{TRUE}$$
$$R : \text{HasSkill}(Pooja, \text{JavaScript}) = \text{TRUE}$$
$$S : \text{HasSkill}(Pooja, \text{NodeJS}) = \text{TRUE}$$
$$T : \text{SatisfiesDegree}(Pooja, \text{BTech}) = \text{TRUE}$$
$$U : \text{SatisfiesExperience}(Pooja, \ge 1.0) = \text{TRUE}$$

### Conjunction Evaluation:
$$P \land Q \land R \land S \land T \land U \equiv \text{T} \land \text{T} \land \text{T} \land \text{T} \land \text{T} \land \text{T} \equiv \text{TRUE}$$

### Modus Ponens Conclusion:
$$\text{Given Rule: } (P \land Q \land R \land S \land T \land U) \rightarrow \text{Eligible}(Pooja)$$
$$\therefore \text{Eligible}(Pooja) = \mathbf{TRUE}$$

---

## 🌐 Production & Vercel Deployment Guide

### Option 1: One-Click Vercel Deployment from GitHub

1. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/<your-username>/LogicMatch.git
   git branch -M main
   git push -u origin main
   ```

2. **Import Project into Vercel**:
   - Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
   - Select your **`LogicMatch`** repository.
   - Vercel automatically detects the pre-configured `vercel.json` file.
   - Click **Deploy**!

3. **What Vercel Configures Automatically**:
   - **Frontend**: Vite React statically built and globally distributed via Vercel Edge Network.
   - **Backend API**: Python serverless functions via `api/index.py` handling all `/api/*` endpoints with automated SQLite seed initialization.

---

## 🎓 Academic Presentation Notes

When presenting this Capstone Project:
1. Open the **Home Page** to introduce the 6-step deterministic pipeline and the 3 pillars.
2. Use the **1-Click Test User dropdown** to log in as **Dr. Alan Turing (Recruiter)**.
3. Open **Create Job** to demonstrate how typing skills instantly generates First-Order predicates in real-time.
4. Navigate to **Candidate Analysis ("Why This Candidate?")** and toggle between **Pooja (96% Pass)** and **Ravi (52% Fail ¬NodeJS)** to demonstrate the formal Modus Ponens deduction and rejection root-cause analysis.
5. Open the **Predicate Logic Explorer** to demonstrate the 5 Discrete Math modules:
   - *Set Theory*: Interactive Venn diagram with $R \cap C$ and Jaccard similarity.
   - *Relations*: Graph network showing $Candidate \to Skill$ and $Job \to Skill$.
   - *Quantifiers*: Live evaluation of $\forall x$ and $\exists x$ over the applicant database.
   - *Truth Tables*: Dynamic $2^n$-row Boolean evaluations.
6. Switch to candidate **Pooja** or upload any test PDF resume to demonstrate real-time text parsing, entity extraction, and fact compilation.

---

## 📜 License
Developed for Discrete Mathematics Capstone Project. Open source for academic and educational evaluation.
