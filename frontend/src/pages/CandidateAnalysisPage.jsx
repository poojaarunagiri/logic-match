import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { ProofCard } from "../components/ProofCard";
import { VennDiagram } from "../components/VennDiagram";
import {
  SearchCode,
  Layers,
  Brain,
  ShieldCheck,
  Award,
  Sparkles,
  ArrowRight,
  Calculator,
  User,
  Briefcase
} from "lucide-react";

export function CandidateAnalysisPage({ initialJobId, initialCandidateId, setCurrentPage }) {
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId || 1);
  const [selectedCandidateId, setSelectedCandidateId] = useState(initialCandidateId || 1);

  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("proof"); // "proof" | "venn" | "score"

  // Load initial dropdowns
  useEffect(() => {
    async function loadMeta() {
      try {
        const [jobsRes, candsRes] = await Promise.all([
          api.getJobs(),
          api.getCandidates()
        ]);
        setJobs(jobsRes.jobs || []);
        setCandidates(candsRes.candidates || []);

        if (!initialJobId && jobsRes.jobs?.length > 0) {
          setSelectedJobId(jobsRes.jobs[0].id);
        }
        if (!initialCandidateId && candsRes.candidates?.length > 0) {
          setSelectedCandidateId(candsRes.candidates[0].id);
        }
      } catch (err) {
        console.error("Error loading analysis meta:", err);
      }
    }
    loadMeta();
  }, [initialJobId, initialCandidateId]);

  // Load deep logic evaluation whenever Job or Candidate changes
  useEffect(() => {
    async function evaluate() {
      if (!selectedJobId || !selectedCandidateId) return;
      setLoading(true);
      try {
        const data = await api.evaluateMatching(selectedJobId, selectedCandidateId);
        setMatchData(data);
      } catch (err) {
        console.error("Error evaluating candidate matching:", err);
      } finally {
        setLoading(false);
      }
    }
    evaluate();
  }, [selectedJobId, selectedCandidateId]);

  const candidate = matchData?.candidate;
  const job = matchData?.job;
  const evaluation = matchData?.evaluation;
  const setTheory = matchData?.set_theory;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-600">
              Explainable Decision Matrix
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
              "Why This Candidate?"
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
            Candidate Predicate Logic Analysis
          </h1>
          <p className="text-xs text-slate-500">
            Step-by-step mathematical truth valuation and discrete logic proof trace for any candidate-job pair.
          </p>
        </div>
      </div>

      {/* 2. Interactive Candidate & Job Selector Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full md:w-auto flex-1">
          {/* Candidate Select */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 uppercase flex items-center space-x-1">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span>Select Candidate Profile:</span>
            </label>
            <select
              value={selectedCandidateId}
              onChange={(e) => setSelectedCandidateId(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.education_degree}, {c.experience_years} yrs exp)
                </option>
              ))}
            </select>
          </div>

          {/* Job Select */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 uppercase flex items-center space-x-1">
              <Briefcase className="w-3.5 h-3.5 text-purple-600" />
              <span>Select Job Position:</span>
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-bold focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.company})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap gap-1.5 self-start md:self-end">
          <button
            onClick={() => {
              setSelectedCandidateId(1); // Pooja
              setSelectedJobId(1);
            }}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
          >
            Pooja (Pass 96%)
          </button>
          <button
            onClick={() => {
              setSelectedCandidateId(4); // Ravi (Missing NodeJS)
              setSelectedJobId(1);
            }}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition"
          >
            Ravi (Fail ¬NodeJS)
          </button>
          <button
            onClick={() => {
              setSelectedCandidateId(6); // Vikram (Junior Exp)
              setSelectedJobId(1);
            }}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition"
          >
            Vikram (Fail ¬Exp)
          </button>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex border-b border-slate-200 space-x-4">
        <button
          onClick={() => setActiveTab("proof")}
          className={`pb-3 text-xs font-bold transition flex items-center space-x-2 border-b-2 ${
            activeTab === "proof"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Formal Proof & "Why This Candidate?"</span>
        </button>

        <button
          onClick={() => setActiveTab("venn")}
          className={`pb-3 text-xs font-bold transition flex items-center space-x-2 border-b-2 ${
            activeTab === "venn"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Set Theory & Venn Diagram (R ∩ C)</span>
        </button>

        <button
          onClick={() => setActiveTab("score")}
          className={`pb-3 text-xs font-bold transition flex items-center space-x-2 border-b-2 ${
            activeTab === "score"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Transparent Mathematical Scoring Formula</span>
        </button>
      </div>

      {/* 4. Tab Contents */}
      {loading ? (
        <div className="p-12 flex items-center justify-center bg-white rounded-2xl border border-slate-200">
          <div className="text-center space-y-3">
            <Brain className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
            <p className="text-xs font-mono text-slate-500">Evaluating Propositional Calculus Proof Trace...</p>
          </div>
        </div>
      ) : (
        <div>
          {activeTab === "proof" && (
            <ProofCard
              evaluation={evaluation}
              candidateName={candidate?.full_name}
              jobTitle={job?.title}
            />
          )}

          {activeTab === "venn" && (
            <VennDiagram setTheoryData={setTheory} />
          )}

          {activeTab === "score" && evaluation && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Transparent Score Breakdown (No Random Numbers)
                </h3>
                <p className="text-xs text-slate-500">
                  Mathematical formula combining required skill satisfiability, preferred skills bonus, experience threshold, and education tier.
                </p>
              </div>

              {/* Mathematical Formula Display */}
              <div className="p-4 rounded-xl bg-slate-900 text-indigo-300 font-mono text-xs space-y-2">
                <p className="text-white font-bold">
                  Score = (0.55 × ReqRatio) + (0.20 × PrefRatio) + (0.15 × ExpRatio) + (0.10 × EduRatio)
                </p>
                <p className="text-slate-400 text-[11px]">
                  Where ReqRatio is 1.0 iff ∀s ∈ RequiredSkills, HasSkill(c, s) = TRUE.
                </p>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs font-bold text-slate-500 uppercase">Required Skills (55%)</span>
                  <p className="text-lg font-mono font-bold text-slate-900">
                    {evaluation.score_breakdown?.required_skills_ratio} Matched
                  </p>
                  <p className="text-[11px] text-slate-400">Strict Core Conjunction</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs font-bold text-slate-500 uppercase">Preferred Skills (20%)</span>
                  <p className="text-lg font-mono font-bold text-slate-900">
                    {evaluation.score_breakdown?.preferred_skills_ratio} Matched
                  </p>
                  <p className="text-[11px] text-slate-400">Bonus Competencies</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs font-bold text-slate-500 uppercase">Experience (15%)</span>
                  <p className="text-lg font-mono font-bold text-slate-900">
                    {evaluation.score_breakdown?.experience_val}
                  </p>
                  <p className="text-[11px] text-slate-400">Experience Threshold</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs font-bold text-slate-500 uppercase">Education (10%)</span>
                  <p className="text-lg font-mono font-bold text-slate-900 truncate">
                    {evaluation.score_breakdown?.education_val}
                  </p>
                  <p className="text-[11px] text-slate-400">Academic Qualification</p>
                </div>
              </div>

              {/* Total Calculated Score Banner */}
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 uppercase">
                  Final Evaluated Logical Match Score:
                </span>
                <span className="text-2xl font-mono font-extrabold text-indigo-700">
                  {evaluation.match_score}%
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
