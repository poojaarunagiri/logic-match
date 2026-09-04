import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { User, Mail, Phone, GraduationCap, Clock, Award, Binary, Plus, X, CheckCircle, ShieldCheck, Sparkles } from "lucide-react";

export function CandidateProfilePage() {
  const { user } = useAuth();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form states
  const [fullName, setFullName] = useState("");
  const [educationDegree, setEducationDegree] = useState("B.Tech");
  const [experienceYears, setExperienceYears] = useState(1.0);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [certs, setCerts] = useState([]);
  const [newCert, setNewCert] = useState("");
  const [predicates, setPredicates] = useState([]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await api.getCandidate(user?.candidate_id || 1);
      const c = res.candidate;
      setCandidate(c);
      setFullName(c.full_name || "");
      setEducationDegree(c.education_degree || "B.Tech");
      setExperienceYears(c.experience_years || 0);
      setSkills(c.skills || []);
      setCerts(c.certifications || []);
      setPredicates(c.predicates || []);
    } catch (err) {
      console.error("Error loading candidate profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [user]);

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (s) => {
    setSkills(skills.filter((sk) => sk !== s));
  };

  const handleAddCert = () => {
    if (newCert.trim() && !certs.includes(newCert.trim())) {
      setCerts([...certs, newCert.trim()]);
      setNewCert("");
    }
  };

  const handleRemoveCert = (c) => {
    setCerts(certs.filter((cert) => cert !== c));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      const res = await api.updateCandidate(user?.candidate_id || 1, {
        full_name: fullName,
        education_degree: educationDegree,
        experience_years: parseFloat(experienceYears),
        skills,
        certifications: certs,
      });
      setSuccess(true);
      if (res.predicates) {
        setPredicates(res.predicates);
      }
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert("Error saving profile: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
            Candidate Knowledge Base
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
            Universe Fact Registry
          </span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Profile & Logical Facts</h1>
        <p className="text-xs text-slate-500">
          Your extracted profile attributes and auto-compiled First-Order Logic facts.
        </p>
      </div>

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center space-x-2">
          <CheckCircle className="w-4 h-4" />
          <span>Profile updated! Logical facts have been recompiled into the Knowledge Base.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Editable Form (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Education Degree</label>
                <select
                  value={educationDegree}
                  onChange={(e) => setEducationDegree(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="B.Tech">B.Tech / B.E (Engineering)</option>
                  <option value="M.Tech">M.Tech / M.S (Master's)</option>
                  <option value="MCA">MCA (Computer Applications)</option>
                  <option value="BCA">BCA (Bachelor's)</option>
                  <option value="B.Sc">B.Sc Computer Science</option>
                  <option value="Ph.D">Ph.D (Doctorate)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Years of Experience</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Skills */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                My Skills (HasSkill Facts)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="e.g. React, Docker, Python"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-3 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200"
                  >
                    <span>{s}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(s)}
                      className="ml-1.5 text-indigo-400 hover:text-indigo-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Certifications (HasCertification Facts)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCert}
                  onChange={(e) => setNewCert(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCert();
                    }
                  }}
                  placeholder="e.g. NPTEL, AWS Certified"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onClick={handleAddCert}
                  className="px-3 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {certs.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-purple-50 text-purple-700 border border-purple-200"
                  >
                    <span>{c}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCert(c)}
                      className="ml-1.5 text-purple-400 hover:text-purple-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 mt-4 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-1.5"
            >
              <span>{saving ? "Updating Facts..." : "Save Profile & Refresh Predicates"}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Compiled Facts in Knowledge Base (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 text-slate-200 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-indigo-400">
                <Binary className="w-4 h-4" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
                  Registered Logical Facts
                </h3>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                {predicates.length} Truth Values
              </span>
            </div>

            {/* Fact List */}
            <div className="space-y-2 font-mono text-xs max-h-96 overflow-y-auto pr-1">
              {predicates.map((p, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 flex items-center justify-between">
                  <span className="text-indigo-300 font-semibold">{p.predicate_type}({p.argument1}, {p.argument2})</span>
                  <span className="text-[10px] font-bold text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-800">
                    = TRUE
                  </span>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 font-mono leading-relaxed">
              Whenever a job evaluation runs, these atomic facts are evaluated in conjunction: <br/>
              <span className="text-indigo-300 font-bold">HasSkill(x, s₁) ∧ HasSkill(x, s₂) ∧ ...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
