import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { ProofCard } from "../components/ProofCard";
import { VennDiagram } from "../components/VennDiagram";
import { SearchCode, Layers, ShieldCheck, Sparkles, Brain, Lightbulb, ArrowRight } from "lucide-react";

export function MyMatchResultsPage({ initialJobId, setCurrentPage }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId || 1);
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("proof"); // "proof" | "venn"

  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await api.getJobs();
        setJobs(res.jobs || []);
        if (!initialJobId && res.jobs?.length > 0) {
          setSelectedJobId(res.jobs[0].id);
        }
      } catch (err) {
        console.error("Error loading jobs:", err);
      }
    }
    loadJobs();
  }, [initialJobId]);

  useEffect(() => {
    async function evaluate() {
      if (!selectedJobId) return;
      setLoading(true);
      try {
        const res = await api.evaluateMatching(selectedJobId, user?.candidate_id || 1);
        setMatchData(res);
      } catch (err) {
        console.error("Error loading match results:", err);
      } finally {
        setLoading(false);
      }
    }
    evaluate();
  }, [selectedJobId, user]);

  const candidate = matchData?.candidate;
  const job = matchData?.job;
  const evaluation = matchData?.evaluation;
  const setTheory = matchData?.set_theory;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-600">
              Personalized Decision Proof
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
              Zero Black-Box Screening
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">My Match Results & Proof Trace</h1>
          <p className="text-xs text-slate-500">
            Inspect the exact truth valuations that determined your eligibility.
          </p>
        </div>

        {/* Job Selector */}
        <div className="flex items-center space-x-2">
          <label className="text-xs font-bold text-slate-700 uppercase">Select Applied Job:</label>
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.company})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs */}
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
          <span>Formal Proof & Decision Reasoning</span>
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
          <span>Set Theory Venn Diagram (R ∩ C)</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
          <Brain className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-2" />
          <p className="text-xs font-mono text-slate-500">Evaluating Discrete Logic Proof Trace...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === "proof" && (
            <div className="space-y-6">
              <ProofCard
                evaluation={evaluation}
                candidateName={candidate?.full_name}
                jobTitle={job?.title}
              />

              {/* Constructive Improvement Recommendations */}
              {evaluation?.missing_predicates?.length > 0 && (
                <div className="p-6 rounded-2xl bg-amber-50/80 border border-amber-200 shadow-sm space-y-3">
                  <div className="flex items-center space-x-2 text-amber-900">
                    <Lightbulb className="w-5 h-5 text-amber-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider">
                      How to Achieve 100% Logical Eligibility (Truth = TRUE)
                    </h3>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    To satisfy the antecedent conjunction formula <span className="font-mono font-bold">({evaluation?.formula_symbols}) → Eligible(x)</span>, add or acquire the missing predicates:
                  </p>
                  <ul className="list-disc list-inside text-xs text-amber-900 space-y-1 font-mono">
                    {evaluation.missing_predicates.map((m, i) => (
                      <li key={i}>
                        Acquire <strong>{m.name}</strong> to convert <span className="text-rose-700 font-bold">{m.predicate}</span> into <span className="text-emerald-700 font-bold">TRUE</span>.
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2">
                    <button
                      onClick={() => setCurrentPage("candidate-profile")}
                      className="px-3.5 py-1.5 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 transition"
                    >
                      Update My Profile Skills →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "venn" && (
            <VennDiagram setTheoryData={setTheory} />
          )}
        </div>
      )}
    </div>
  );
}
