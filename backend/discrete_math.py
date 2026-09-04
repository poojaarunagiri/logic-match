import itertools
import re

class DiscreteMathEngine:
    """Specialized engine for Set Theory, Relations, Quantifiers, and Truth Tables."""

    # ==========================================
    # 1. SET THEORY MODULE
    # ==========================================
    @staticmethod
    def calculate_set_theory(required_skills: list, candidate_skills: list, preferred_skills: list = None) -> dict:
        """
        Calculates formal set operations between Job Skills and Candidate Skills.
        """
        R = set(required_skills)
        C = set(candidate_skills)
        P = set(preferred_skills or [])

        # Standard Set Operations
        intersection_req = R.intersection(C)       # R ∩ C (Required Satisfied)
        difference_req = R.difference(C)           # R \ C (Missing Required Skills)
        intersection_pref = P.intersection(C)     # P ∩ C (Preferred Satisfied)
        additional_skills = C.difference(R.union(P)) # C \ (R ∪ P) (Extra Skills)
        union_all = R.union(C)                    # R ∪ C
        sym_diff = R.symmetric_difference(C)      # R Δ C

        # Formal Set Properties
        is_subset = R.issubset(C)                 # R ⊆ C (Strictly contains all required skills)
        is_superset = C.issuperset(R)
        is_disjoint = R.isdisjoint(C)             # R ∩ C = ∅

        # Jaccard Similarity Index: |R ∩ C| / |R ∪ C|
        jaccard_index = len(intersection_req) / len(union_all) if len(union_all) > 0 else 0.0

        return {
            "sets": {
                "R": sorted(list(R)),
                "C": sorted(list(C)),
                "P": sorted(list(P)),
            },
            "cardinalities": {
                "card_R": len(R),
                "card_C": len(C),
                "card_P": len(P),
                "card_R_inter_C": len(intersection_req),
                "card_R_diff_C": len(difference_req),
                "card_P_inter_C": len(intersection_pref),
                "card_union": len(union_all)
            },
            "operations": {
                "intersection_req": sorted(list(intersection_req)),   # R ∩ C
                "difference_req": sorted(list(difference_req)),       # R \ C
                "intersection_pref": sorted(list(intersection_pref)), # P ∩ C
                "additional_skills": sorted(list(additional_skills)), # C \ (R ∪ P)
                "union_all": sorted(list(union_all)),                 # R ∪ C
                "symmetric_difference": sorted(list(sym_diff))        # R Δ C
            },
            "relations": {
                "is_subset_R_in_C": is_subset,
                "is_disjoint": is_disjoint,
                "jaccard_similarity": round(jaccard_index, 3),
                "jaccard_percentage": round(jaccard_index * 100, 1)
            },
            "latex_formulas": {
                "intersection": f"R \\cap C = \\{{{', '.join(sorted(list(intersection_req))) if intersection_req else '\\emptyset'}\\}}",
                "difference": f"R \\setminus C = \\{{{', '.join(sorted(list(difference_req))) if difference_req else '\\emptyset'}\\}}",
                "subset_check": f"R \\subseteq C \\iff (R \\cap C = R) \\implies {is_subset}",
                "jaccard": f"J(R, C) = \\frac{{|R \\cap C|}}{{|R \\cup C|}} = \\frac{{{len(intersection_req)}}}{{{len(union_all)}}} = {round(jaccard_index, 3)}"
            }
        }

    # ==========================================
    # 2. RELATIONS MODULE
    # ==========================================
    @staticmethod
    def generate_relations_graph(candidates: list, jobs: list, skills_catalog: list) -> dict:
        """
        Generates formal binary relations:
        - R1: Candidate -> hasSkill -> Skill
        - R2: Job -> requiresSkill -> Skill
        - R3: Candidate -> appliesFor -> Job
        - R4: Candidate -> matches -> Job
        """
        nodes = []
        edges = []

        # Candidate Nodes
        for cand in candidates:
            nodes.append({
                "id": f"cand_{cand['id']}",
                "label": cand["full_name"],
                "type": "candidate",
                "color": "#6366f1",
                "degree": cand.get("education_degree", "B.Tech"),
                "exp": cand.get("experience_years", 0)
            })

        # Job Nodes
        for job in jobs:
            nodes.append({
                "id": f"job_{job['id']}",
                "label": job["title"],
                "type": "job",
                "color": "#8b5cf6",
                "company": job.get("company", "Tech Corp")
            })

        # Skill Nodes (filter to relevant ones)
        rendered_skills = set()
        for cand in candidates:
            for s in cand.get("skills", []):
                rendered_skills.add(s)
        for job in jobs:
            for s in job.get("required_skills", []):
                rendered_skills.add(s)

        for s in sorted(list(rendered_skills))[:20]: # top 20 for graph clarity
            nodes.append({
                "id": f"skill_{s.replace(' ', '_').replace('.', '_')}",
                "label": s,
                "type": "skill",
                "color": "#06b6d4"
            })

        # Add Candidate -> Skill Edges (hasSkill)
        for cand in candidates:
            for s in cand.get("skills", []):
                if s in rendered_skills:
                    edges.append({
                        "source": f"cand_{cand['id']}",
                        "target": f"skill_{s.replace(' ', '_').replace('.', '_')}",
                        "relation": "hasSkill",
                        "label": "hasSkill",
                        "color": "#94a3b8"
                    })

        # Add Job -> Skill Edges (requiresSkill)
        for job in jobs:
            for s in job.get("required_skills", []):
                if s in rendered_skills:
                    edges.append({
                        "source": f"job_{job['id']}",
                        "target": f"skill_{s.replace(' ', '_').replace('.', '_')}",
                        "relation": "requiresSkill",
                        "label": "requiresSkill",
                        "color": "#f43f5e"
                    })

        # Add Candidate -> Job Applications / Matches
        for cand in candidates:
            for app in cand.get("applications", []):
                edges.append({
                    "source": f"cand_{cand['id']}",
                    "target": f"job_{app['job_id']}",
                    "relation": "appliesFor",
                    "label": app.get("status", "Applied"),
                    "status": app.get("status", "Pending"),
                    "color": "#10b981" if app.get("status") in ["Eligible", "Highly Eligible"] else "#f59e0b"
                })

        return {
            "nodes": nodes,
            "edges": edges,
            "formal_properties": {
                "domain_hasSkill": "Set of all Candidates (C)",
                "codomain_hasSkill": "Set of all Skills (S)",
                "relation_type": "Many-to-Many Bipartite Relation",
                "is_function": False,
                "cardinality_edges": len(edges)
            }
        }

    # ==========================================
    # 3. QUANTIFIER EVALUATOR MODULE (∀x, ∃x)
    # ==========================================
    @staticmethod
    def evaluate_quantifiers(candidates: list, jobs: list) -> list:
        """
        Evaluates formal First-Order Quantified Statements over the database universe of applicants.
        """
        universe_size = len(candidates)
        results = []

        if universe_size == 0:
            return results

        # 1. Statement: ∃x [Eligible(x, Job1)]
        # "There exists at least one eligible candidate for Full Stack Developer"
        job1 = jobs[0] if jobs else None
        if job1:
            req_skills = [s.lower() for s in job1.get("required_skills", [])]
            min_exp = float(job1.get("min_exp_years", 1.0))
            
            eligible_witnesses = []
            for c in candidates:
                c_skills = [s.lower() for s in c.get("skills", [])]
                has_all_req = all(rs in c_skills for rs in req_skills)
                has_exp = float(c.get("experience_years", 0)) >= min_exp
                if has_all_req and has_exp:
                    eligible_witnesses.append(c["full_name"])

            results.append({
                "id": "q1",
                "type": "Existential (∃)",
                "formula": f"∃x [ Candidate(x) ∧ Eligible(x, {job1.get('title', 'Job')}) ]",
                "meaning": f"There exists at least one candidate x in the applicant pool who is strictly eligible for '{job1.get('title')}'.",
                "truth_value": len(eligible_witnesses) > 0,
                "witnesses": eligible_witnesses,
                "counterexamples": [],
                "explanation": f"Evaluated over |U| = {universe_size} candidates. Found {len(eligible_witnesses)} witness(es): {', '.join(eligible_witnesses) if eligible_witnesses else 'None'}."
            })

        # 2. Statement: ∀x [ HasSkill(x, React) → HasSkill(x, JavaScript) ]
        # "Every candidate who knows React also knows JavaScript"
        react_implies_js_failed = []
        satisfied_count = 0
        for c in candidates:
            c_skills = [s.lower() for s in c.get("skills", [])]
            has_react = "react" in c_skills
            has_js = "javascript" in c_skills or "js" in c_skills
            # Implication P -> Q is false ONLY if P is True and Q is False
            if has_react and not has_js:
                react_implies_js_failed.append(c["full_name"])
            else:
                satisfied_count += 1

        results.append({
            "id": "q2",
            "type": "Universal (∀)",
            "formula": "∀x [ HasSkill(x, React) → HasSkill(x, JavaScript) ]",
            "meaning": "For every candidate x in the universe, knowing React logically implies knowing JavaScript.",
            "truth_value": len(react_implies_js_failed) == 0,
            "witnesses": [c["full_name"] for c in candidates if "react" in [s.lower() for s in c.get("skills", [])]],
            "counterexamples": react_implies_js_failed,
            "explanation": "Universal statement holds TRUE if no candidate possesses React without JavaScript. " + (f"Counterexamples: {', '.join(react_implies_js_failed)}" if react_implies_js_failed else "True for all candidates in domain.")
        })

        # 3. Statement: ∀x [ Experience(x) ≥ 3 → HasDegree(x, BTech) ∨ HasDegree(x, MTech) ]
        # "Every candidate with 3+ years experience holds an engineering degree"
        exp_edu_failed = []
        for c in candidates:
            exp = float(c.get("experience_years", 0))
            deg = c.get("education_degree", "")
            has_eng_deg = deg in ["B.Tech", "B.E", "M.Tech", "M.S", "Ph.D"]
            if exp >= 3.0 and not has_eng_deg:
                exp_edu_failed.append(f"{c['full_name']} ({exp} yrs, {deg})")

        results.append({
            "id": "q3",
            "type": "Universal (∀)",
            "formula": "∀x [ Experience(x) ≥ 3.0 → (HasDegree(x, BTech) ∨ HasDegree(x, MTech)) ]",
            "meaning": "Every senior candidate with at least 3 years experience possesses a B.Tech or M.Tech degree.",
            "truth_value": len(exp_edu_failed) == 0,
            "witnesses": [c["full_name"] for c in candidates if float(c.get("experience_years", 0)) >= 3.0],
            "counterexamples": exp_edu_failed,
            "explanation": "Evaluating antecedent Experience(x) ≥ 3.0. " + (f"Falsified by: {', '.join(exp_edu_failed)}" if exp_edu_failed else "Satisfied by all candidates.")
        })

        # 4. Statement: ∃x [ HasCertification(x, NPTEL) ∧ Eligible(x, Job) ]
        nptel_witnesses = []
        for c in candidates:
            certs = [cert.lower() for cert in c.get("certifications", [])]
            if any("nptel" in cert for cert in certs):
                nptel_witnesses.append(c["full_name"])

        results.append({
            "id": "q4",
            "type": "Existential (∃)",
            "formula": "∃x [ HasCertification(x, NPTEL) ∧ Candidate(x) ]",
            "meaning": "There exists at least one candidate who completed an NPTEL certification.",
            "truth_value": len(nptel_witnesses) > 0,
            "witnesses": nptel_witnesses,
            "counterexamples": [],
            "explanation": f"Existential query confirmed with {len(nptel_witnesses)} witness(es): {', '.join(nptel_witnesses) if nptel_witnesses else 'None'}."
        })

        return results

    # ==========================================
    # 4. TRUTH TABLE GENERATOR
    # ==========================================
    @staticmethod
    def generate_truth_table(formula_type: str = "AND") -> dict:
        """
        Generates dynamic Discrete Mathematics truth tables with row-by-row Boolean evaluations.
        Supports standard logic gates and compound formulas.
        """
        predefined = {
            "AND": {
                "name": "Conjunction (P ∧ Q)",
                "symbol": "P ∧ Q",
                "vars": ["P", "Q"],
                "description": "True if and only if both P and Q are TRUE.",
                "eval_fn": lambda p, q: p and q
            },
            "OR": {
                "name": "Disjunction (P ∨ Q)",
                "symbol": "P ∨ Q",
                "vars": ["P", "Q"],
                "description": "True if at least one of P or Q is TRUE.",
                "eval_fn": lambda p, q: p or q
            },
            "NOT": {
                "name": "Negation (¬P)",
                "symbol": "¬P",
                "vars": ["P"],
                "description": "Inverts the truth value of proposition P.",
                "eval_fn": lambda p: not p
            },
            "IMPLICATION": {
                "name": "Conditional / Implication (P → Q)",
                "symbol": "P → Q",
                "vars": ["P", "Q"],
                "description": "False only when antecedent P is TRUE and consequent Q is FALSE (¬P ∨ Q).",
                "eval_fn": lambda p, q: (not p) or q
            },
            "BICONDITIONAL": {
                "name": "Biconditional / Equivalence (P ↔ Q)",
                "symbol": "P ↔ Q",
                "vars": ["P", "Q"],
                "description": "True when both P and Q have identical truth values.",
                "eval_fn": lambda p, q: p == q
            },
            "XOR": {
                "name": "Exclusive OR (P ⊕ Q)",
                "symbol": "P ⊕ Q",
                "vars": ["P", "Q"],
                "description": "True if exactly one of P or Q is TRUE.",
                "eval_fn": lambda p, q: p != q
            },
            "ELIGIBILITY_RULE": {
                "name": "Job Screening Compound Conjunction (P ∧ Q ∧ R → S)",
                "symbol": "(P ∧ Q ∧ R) → S",
                "vars": ["P", "Q", "R"],
                "description": "P: Skills Satisfied, Q: Education Satisfied, R: Experience Satisfied => S: Eligible.",
                "eval_fn": lambda p, q, r: p and q and r
            }
        }

        config = predefined.get(formula_type.upper(), predefined["AND"])
        var_names = config["vars"]
        num_vars = len(var_names)

        # Generate 2^n combinations: True/False
        rows = []
        combos = list(itertools.product([True, False], repeat=num_vars))

        all_true = True
        all_false = True

        for combo in combos:
            res = config["eval_fn"](*combo)
            if res:
                all_false = False
            else:
                all_true = False

            row_dict = {}
            for idx, v in enumerate(var_names):
                row_dict[v] = combo[idx]
            row_dict["result"] = res
            row_dict["result_symbol"] = "T" if res else "F"
            rows.append(row_dict)

        classification = "Tautology" if all_true else ("Contradiction" if all_false else "Contingency")

        return {
            "formula_name": config["name"],
            "formula_symbol": config["symbol"],
            "variables": var_names,
            "description": config["description"],
            "classification": classification,
            "total_rows": len(rows),
            "rows": rows
        }
