import json

DEGREE_HIERARCHY = {
    "Ph.D": 5,
    "M.Tech": 4,
    "M.S": 4,
    "MCA": 4,
    "MBA": 3.5,
    "B.Tech": 3,
    "B.E": 3,
    "BCA": 2,
    "B.Sc": 2,
    "B.A": 1.5,
    "Diploma": 1
}

def clean_identifier(text: str) -> str:
    """Sanitize entity names for formal predicate formatting."""
    return "".join(c for c in text if c.isalnum() or c in ("_", "-")).replace("-", "_")

def degree_satisfies(cand_degree: str, req_degree: str) -> bool:
    cand_score = DEGREE_HIERARCHY.get(cand_degree, 2.5)
    req_score = DEGREE_HIERARCHY.get(req_degree, 2.5)
    return cand_score >= req_score

class PredicateEngine:
    """Discrete Mathematics First-Order Predicate Logic Engine."""

    @staticmethod
    def generate_candidate_predicates(candidate_data: dict) -> list:
        """
        Generate formal logical facts from candidate profile.
        Returns list of dicts with predicate signatures, arguments, and truth values.
        """
        c_name = clean_identifier(candidate_data.get("full_name", "Candidate"))
        predicates = []

        # Skill Predicates: HasSkill(Candidate, Skill)
        skills = candidate_data.get("skills", [])
        for skill in skills:
            predicates.append({
                "predicate": f"HasSkill({c_name}, {clean_identifier(skill)})",
                "predicate_type": "HasSkill",
                "argument1": c_name,
                "argument2": skill,
                "truth_value": True,
                "description": f"{candidate_data.get('full_name')} possesses {skill} competency."
            })

        # Education Predicate: HasDegree(Candidate, Degree)
        edu = candidate_data.get("education_degree", "B.Tech")
        predicates.append({
            "predicate": f"HasDegree({c_name}, {clean_identifier(edu)})",
            "predicate_type": "HasDegree",
            "argument1": c_name,
            "argument2": edu,
            "truth_value": True,
            "description": f"{candidate_data.get('full_name')} holds a {edu} degree."
        })

        # Experience Predicate: HasExperience(Candidate, Years)
        exp = candidate_data.get("experience_years", 0.0)
        predicates.append({
            "predicate": f"HasExperience({c_name}, {exp})",
            "predicate_type": "HasExperience",
            "argument1": c_name,
            "argument2": str(exp),
            "truth_value": True,
            "description": f"{candidate_data.get('full_name')} has {exp} years of industry experience."
        })

        # Certification Predicates: HasCertification(Candidate, Cert)
        certs = candidate_data.get("certifications", [])
        for cert in certs:
            predicates.append({
                "predicate": f"HasCertification({c_name}, {clean_identifier(cert)})",
                "predicate_type": "HasCertification",
                "argument1": c_name,
                "argument2": cert,
                "truth_value": True,
                "description": f"{candidate_data.get('full_name')} holds {cert} certification."
            })

        return predicates

    @staticmethod
    def generate_job_predicates(job_data: dict) -> list:
        """
        Generate formal logical requirements from job criteria.
        """
        j_id = f"Job{job_data.get('id', 1)}"
        predicates = []

        # Required Skills: RequiredSkill(Job, Skill)
        req_skills = job_data.get("required_skills", [])
        for skill in req_skills:
            predicates.append({
                "predicate": f"RequiredSkill({j_id}, {clean_identifier(skill)})",
                "predicate_type": "RequiredSkill",
                "argument1": j_id,
                "argument2": skill,
                "truth_value": True,
                "description": f"{skill} is a strictly required competency for {job_data.get('title')}."
            })

        # Preferred Skills: PreferredSkill(Job, Skill)
        pref_skills = job_data.get("preferred_skills", [])
        for skill in pref_skills:
            predicates.append({
                "predicate": f"PreferredSkill({j_id}, {clean_identifier(skill)})",
                "predicate_type": "PreferredSkill",
                "argument1": j_id,
                "argument2": skill,
                "truth_value": True,
                "description": f"{skill} is a preferred/bonus competency."
            })

        # Required Education: RequiredEducation(Job, Degree)
        edu = job_data.get("education_req", "B.Tech")
        predicates.append({
            "predicate": f"RequiredEducation({j_id}, {clean_identifier(edu)})",
            "predicate_type": "RequiredEducation",
            "argument1": j_id,
            "argument2": edu,
            "truth_value": True,
            "description": f"Minimum required qualification is {edu}."
        })

        # Required Experience: RequiredExperience(Job, >=MinExp)
        min_exp = job_data.get("min_exp_years", 1.0)
        predicates.append({
            "predicate": f"RequiredExperience({j_id}, >={min_exp})",
            "predicate_type": "RequiredExperience",
            "argument1": j_id,
            "argument2": f">={min_exp}",
            "truth_value": True,
            "description": f"Minimum required experience is {min_exp} years."
        })

        return predicates

    @staticmethod
    def evaluate_predicate_rules(job: dict, candidate: dict) -> dict:
        """
        Evaluate full first-order logic matching rules between candidate facts and job requirements.
        Generates propositions, atomic evaluations, truth tables, and mathematical proof trace.
        """
        c_name = clean_identifier(candidate.get("full_name", "Candidate"))
        j_title = job.get("title", "Position")
        j_id = f"Job{job.get('id', 1)}"

        req_skills = job.get("required_skills", [])
        pref_skills = job.get("preferred_skills", [])
        cand_skills = candidate.get("skills", [])
        cand_skills_lower = [s.lower() for s in cand_skills]

        # 1. Evaluate Required Skills Predicates
        atomic_conditions = []
        proposition_symbols = ["P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"]
        prop_idx = 0

        req_skill_evals = []
        all_req_skills_passed = True
        missing_skills = []

        for skill in req_skills:
            has_skill = any(skill.lower() == cs for cs in cand_skills_lower)
            if not has_skill:
                all_req_skills_passed = False
                missing_skills.append(skill)
            
            symbol = proposition_symbols[prop_idx % len(proposition_symbols)]
            prop_idx += 1

            eval_item = {
                "symbol": symbol,
                "predicate": f"HasSkill({c_name}, {clean_identifier(skill)})",
                "requirement_type": "Required Skill",
                "requirement_name": skill,
                "candidate_value": "Found" if has_skill else "Missing",
                "truth_value": has_skill,
                "truth_symbol": "T" if has_skill else "F",
                "logic_statement": f"RequiredSkill({j_id}, {clean_identifier(skill)}) ∧ HasSkill({c_name}, {clean_identifier(skill)})"
            }
            req_skill_evals.append(eval_item)
            atomic_conditions.append(eval_item)

        # 2. Evaluate Education Predicate
        cand_deg = candidate.get("education_degree", "B.Tech")
        req_deg = job.get("education_req", "B.Tech")
        edu_passed = degree_satisfies(cand_deg, req_deg)

        edu_symbol = proposition_symbols[prop_idx % len(proposition_symbols)]
        prop_idx += 1
        edu_eval = {
            "symbol": edu_symbol,
            "predicate": f"SatisfiesDegree({c_name}, {clean_identifier(req_deg)})",
            "requirement_type": "Education Degree",
            "requirement_name": f"{req_deg} or equivalent",
            "candidate_value": cand_deg,
            "truth_value": edu_passed,
            "truth_symbol": "T" if edu_passed else "F",
            "logic_statement": f"RequiredEducation({j_id}, {clean_identifier(req_deg)}) ∧ HasDegree({c_name}, {clean_identifier(cand_deg)})"
        }
        atomic_conditions.append(edu_eval)

        # 3. Evaluate Experience Predicate
        cand_exp = float(candidate.get("experience_years", 0.0))
        min_exp = float(job.get("min_exp_years", 1.0))
        exp_passed = cand_exp >= min_exp

        exp_symbol = proposition_symbols[prop_idx % len(proposition_symbols)]
        prop_idx += 1
        exp_eval = {
            "symbol": exp_symbol,
            "predicate": f"SatisfiesExperience({c_name}, >={min_exp})",
            "requirement_type": "Experience Threshold",
            "requirement_name": f">={min_exp} years",
            "candidate_value": f"{cand_exp} years",
            "truth_value": exp_passed,
            "truth_symbol": "T" if exp_passed else "F",
            "logic_statement": f"RequiredExperience({j_id}, >={min_exp}) ∧ HasExperience({c_name}, {cand_exp})"
        }
        atomic_conditions.append(exp_eval)

        # 4. Evaluate Preferred Skills (Bonus)
        pref_skill_evals = []
        matched_pref_count = 0
        for skill in pref_skills:
            has_pref = any(skill.lower() == cs for cs in cand_skills_lower)
            if has_pref:
                matched_pref_count += 1
            pref_skill_evals.append({
                "predicate": f"PreferredSkill({j_id}, {clean_identifier(skill)})",
                "skill": skill,
                "found": has_pref,
                "truth_value": has_pref
            })

        # 5. Core Eligibility Formula Evaluation:
        # Eligible(x) = RequiredSkillsSatisfied(x) ∧ EducationSatisfied(x) ∧ ExperienceSatisfied(x)
        is_eligible = all_req_skills_passed and edu_passed and exp_passed

        # Determine Categorical Status
        req_total = len(req_skills) if req_skills else 1
        req_matched_count = sum(1 for e in req_skill_evals if e["truth_value"])
        
        pref_total = len(pref_skills) if pref_skills else 1
        pref_ratio = (matched_pref_count / pref_total) if pref_skills else 1.0
        req_ratio = req_matched_count / req_total

        if is_eligible:
            if pref_ratio >= 0.7:
                eligibility_status = "Highly Eligible"
            else:
                eligibility_status = "Eligible"
        elif req_ratio >= 0.6 and (edu_passed or exp_passed):
            eligibility_status = "Partially Eligible"
        else:
            eligibility_status = "Not Eligible"

        # 6. Transparent Mathematical Score Calculation:
        # Base Score Formula:
        # Score = (0.50 * ReqSkillRatio) + (0.20 * PrefSkillRatio) + (0.15 * ExpRatio) + (0.15 * EduRatio)
        # Capped appropriately
        exp_ratio = min(cand_exp / max(min_exp, 1.0), 1.5) / 1.5
        edu_ratio = 1.0 if edu_passed else 0.5
        
        calc_score = (
            (0.55 * req_ratio) +
            (0.20 * pref_ratio) +
            (0.15 * exp_ratio) +
            (0.10 * edu_ratio)
        ) * 100.0
        final_score = round(min(max(calc_score, 15.0), 99.0), 1)

        # 7. Construct Formal Mathematical Proof Trace
        symbols_str = " ∧ ".join([cond["symbol"] for cond in atomic_conditions])
        truth_eval_str = " ∧ ".join(["T" if cond["truth_value"] else "F" for cond in atomic_conditions])
        final_truth = "TRUE" if is_eligible else "FALSE"

        proof_steps = []
        proof_steps.append({
            "step": 1,
            "title": "Predicate Assignment & Universe Definition",
            "content": f"Let Universe U be the set of all candidate facts for {candidate.get('full_name')} and job requirements for {j_title}."
        })

        for idx, cond in enumerate(atomic_conditions):
            proof_steps.append({
                "step": idx + 2,
                "title": f"Valuation of Condition {cond['symbol']}",
                "content": f"{cond['symbol']} : {cond['predicate']} = {'TRUE' if cond['truth_value'] else 'FALSE'} ({cond['requirement_name']}: {cond['candidate_value']})"
            })

        conjunction_step_num = len(atomic_conditions) + 2
        proof_steps.append({
            "step": conjunction_step_num,
            "title": "Conjunction Evaluation (Rule of Conjunction Introduction)",
            "content": f"Formula: {symbols_str} ≡ {truth_eval_str} ≡ {final_truth}"
        })

        proof_steps.append({
            "step": conjunction_step_num + 1,
            "title": "Final Inference (Modus Ponens)",
            "content": f"Given Rule: ({symbols_str}) → Eligible({c_name})\nSince ({symbols_str}) is {final_truth}, by Modus Ponens we conclude: Eligible({c_name}) = {final_truth}"
        })

        # 8. Missing Predicates & Rejection Explanation
        missing_predicates = []
        for s in missing_skills:
            missing_predicates.append({
                "type": "Skill",
                "name": s,
                "predicate": f"¬HasSkill({c_name}, {clean_identifier(s)})",
                "explanation": f"Required competency '{s}' was not found in the candidate resume."
            })
        if not edu_passed:
            missing_predicates.append({
                "type": "Education",
                "name": req_deg,
                "predicate": f"¬SatisfiesDegree({c_name}, {clean_identifier(req_deg)})",
                "explanation": f"Degree '{cand_deg}' does not satisfy minimum required academic tier '{req_deg}'."
            })
        if not exp_passed:
            missing_predicates.append({
                "type": "Experience",
                "name": f"{min_exp} Years",
                "predicate": f"¬SatisfiesExperience({c_name}, >={min_exp})",
                "explanation": f"Recorded experience of {cand_exp} years is below required {min_exp} years."
            })

        # Mathematical Explanation Text
        if is_eligible:
            explanation = (
                f"Candidate {candidate.get('full_name')} satisfies all required discrete logic conditions. "
                f"Every atomic proposition ({symbols_str}) evaluated to TRUE under the valuation function. "
                f"Therefore, the compound statement ({symbols_str}) evaluates to TRUE, satisfying the antecedent of Rule 4. "
                f"By Modus Ponens, Eligible({c_name}) is TRUE."
            )
        else:
            reasons = [m["explanation"] for m in missing_predicates]
            failed_preds = ", ".join([m["predicate"] for m in missing_predicates])
            explanation = (
                f"Candidate {candidate.get('full_name')} did NOT satisfy all necessary conditions. "
                f"The valuation function produced FALSE for: {failed_preds}. "
                f"Because the conjunction ({symbols_str}) requires all operands to be TRUE, the overall expression evaluates to FALSE. "
                f"Specific root cause: " + "; ".join(reasons)
            )

        return {
            "eligibility_status": eligibility_status,
            "is_eligible": is_eligible,
            "match_score": final_score,
            "required_passed": all_req_skills_passed,
            "education_passed": edu_passed,
            "experience_passed": exp_passed,
            "req_skill_evals": req_skill_evals,
            "pref_skill_evals": pref_skill_evals,
            "atomic_conditions": atomic_conditions,
            "formula_symbols": symbols_str,
            "truth_eval_str": truth_eval_str,
            "proof_steps": proof_steps,
            "missing_predicates": missing_predicates,
            "explanation": explanation,
            "score_breakdown": {
                "required_skills_weight": "55%",
                "required_skills_ratio": f"{req_matched_count}/{req_total}",
                "preferred_skills_weight": "20%",
                "preferred_skills_ratio": f"{matched_pref_count}/{len(pref_skills) if pref_skills else 0}",
                "experience_weight": "15%",
                "experience_val": f"{cand_exp} / {min_exp} yrs",
                "education_weight": "10%",
                "education_val": f"{cand_deg} (Req: {req_deg})"
            }
        }
