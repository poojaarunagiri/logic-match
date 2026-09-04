import React, { useState } from "react";
import { api } from "../services/api";
import { Plus, X, Binary, Sparkles, Briefcase, CheckCircle, ArrowRight, ShieldAlert } from "lucide-react";

export function CreateJobPage({ setCurrentPage }) {
  const [title, setTitle] = useState("Full Stack Developer");
  const [company, setCompany] = useState("Nexus Innovations");
  const [description, setDescription] = useState("Looking for an energetic Full Stack Developer with strong foundations in modern JavaScript, HTML/CSS, and Node.js.");
  const [educationReq, setEducationReq] = useState("B.Tech");
  const [minExpYears, setMinExpYears] = useState(1.0);

  // Skill tags
  const [requiredSkills, setRequiredSkills] = useState(["HTML", "CSS", "JavaScript", "Node.js"]);
  const [newReqSkill, setNewReqSkill] = useState("");

  const [preferredSkills, setPreferredSkills] = useState(["React", "MongoDB"]);
  const [newPrefSkill, setNewPrefSkill] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleAddReqSkill = () => {
    if (newReqSkill.trim() && !requiredSkills.includes(newReqSkill.trim())) {
      setRequiredSkills([...requiredSkills, newReqSkill.trim()]);
      setNewReqSkill("");
    }
  };

  const handleRemoveReqSkill = (skill) => {
    setRequiredSkills(requiredSkills.filter((s) => s !== skill));
  };

  const handleAddPrefSkill = () => {
    if (newPrefSkill.trim() && !preferredSkills.includes(newPrefSkill.trim())) {
      setPreferredSkills([...preferredSkills, newPrefSkill.trim()]);
      setNewPrefSkill("");
    }
  };

  const handleRemovePrefSkill = (skill) => {
    setPreferredSkills(preferredSkills.filter((s) => s !== skill));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.createJob({
        title,
        company,
        description,
        education_req: educationReq,
        min_exp_years: parseFloat(minExpYears),
        required_skills: requiredSkills,
        preferred_skills: preferredSkills,
      });
      setSuccess(true);
      setTimeout(() => {
        setCurrentPage("manage-jobs");
      }, 1200);
    } catch (err) {
      setError(err.message || "Failed to create job");
    } finally {
      setLoading(false);
    }
  };

  const sanitize = (str) => str.replace(/[^a-zA-Z0-9_]/g, "");

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
            Rule Formulation & Job Definition
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
            Auto-Predicate Engine
          </span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Create Job & Generate Predicates</h1>
        <p className="text-xs text-slate-500">
          Define job criteria. LogicMatch automatically translates job requirements into First-Order Logic predicates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Job Input Form (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>Job created and predicates generated successfully! Redirecting...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Job Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Full Stack Developer"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Company Name</label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Nexus Innovations"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Job Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Overview of candidate responsibilities..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Minimum Education Degree</label>
                <select
                  value={educationReq}
                  onChange={(e) => setEducationReq(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="B.Tech">B.Tech / B.E (Engineering)</option>
                  <option value="M.Tech">M.Tech / M.S (Master's)</option>
                  <option value="MCA">MCA (Computer Applications)</option>
                  <option value="BCA">BCA (Bachelor's)</option>
                  <option value="B.Sc">B.Sc Computer Science</option>
                  <option value="Ph.D">Ph.D (Doctorate)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Minimum Experience (Years)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={minExpYears}
                  onChange={(e) => setMinExpYears(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Required Skills (Must pass) */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-rose-700 uppercase tracking-wider">
                  Required Skills (Strict Conjunction: P ∧ Q ∧ R)
                </label>
                <span className="text-[10px] text-slate-400">Must be TRUE for eligibility</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newReqSkill}
                  onChange={(e) => setNewReqSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddReqSkill();
                    }
                  }}
                  placeholder="e.g. Node.js, Python, SQL"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddReqSkill}
                  className="px-3 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {requiredSkills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-rose-50 text-rose-700 border border-rose-200"
                  >
                    <span>{s}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveReqSkill(s)}
                      className="ml-1.5 text-rose-500 hover:text-rose-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Preferred Skills (Bonus) */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-purple-700 uppercase tracking-wider">
                  Preferred Skills (Suitability Weight: 20%)
                </label>
                <span className="text-[10px] text-slate-400">Boosts ranking score</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPrefSkill}
                  onChange={(e) => setNewPrefSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddPrefSkill();
                    }
                  }}
                  placeholder="e.g. React, Docker, AWS"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddPrefSkill}
                  className="px-3 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {preferredSkills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-purple-50 text-purple-700 border border-purple-200"
                  >
                    <span>{s}</span>
                    <button
                      type="button"
                      onClick={() => handleRemovePrefSkill(s)}
                      className="ml-1.5 text-purple-500 hover:text-purple-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-4 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-1.5"
            >
              <span>{loading ? "Compiling Logic Rules..." : "Create Job & Compile Predicates"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right Column: Real-Time Auto-Generated Predicates Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 text-slate-200 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-indigo-400">
                <Binary className="w-4 h-4" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
                  Live Predicate Generator
                </h3>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                Real-Time AST
              </span>
            </div>

            {/* Generated Predicates List */}
            <div className="space-y-2 font-mono text-xs max-h-72 overflow-y-auto pr-1">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                // Mandatory Skill Predicates
              </p>
              {requiredSkills.map((s, idx) => (
                <div key={idx} className="p-2 rounded bg-slate-800/80 border border-slate-700/80 text-rose-300 flex items-center justify-between">
                  <span>RequiredSkill(Job, {sanitize(s)})</span>
                  <span className="text-[10px] text-slate-400">TRUE</span>
                </div>
              ))}

              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider pt-2">
                // Preferred Skill Predicates
              </p>
              {preferredSkills.map((s, idx) => (
                <div key={idx} className="p-2 rounded bg-slate-800/80 border border-slate-700/80 text-purple-300 flex items-center justify-between">
                  <span>PreferredSkill(Job, {sanitize(s)})</span>
                  <span className="text-[10px] text-slate-400">TRUE</span>
                </div>
              ))}

              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider pt-2">
                // Academic & Experience Constraints
              </p>
              <div className="p-2 rounded bg-slate-800/80 border border-slate-700/80 text-indigo-300">
                RequiredEducation(Job, {sanitize(educationReq)})
              </div>
              <div className="p-2 rounded bg-slate-800/80 border border-slate-700/80 text-cyan-300">
                RequiredExperience(Job, &gt;={minExpYears})
              </div>
            </div>

            {/* Inferred Logic Rules */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <p className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider font-mono">
                // Inferred Rule Formula (Modus Ponens Target)
              </p>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 leading-relaxed">
                <span className="text-purple-400 font-bold">Rule: </span>
                ({requiredSkills.map(sanitize).map((s) => `HasSkill(x, ${s})`).join(" ∧ ")} ∧ SatisfiesEdu(x) ∧ SatisfiesExp(x)) → <span className="text-emerald-400 font-bold">Eligible(x)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
