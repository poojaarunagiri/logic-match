import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import confetti from "canvas-confetti";
import { Briefcase, CheckCircle2, XCircle, AlertCircle, SearchCode, ArrowRight, Sparkles, Binary, ShieldCheck } from "lucide-react";

export function AvailableJobsPage({ initialJobId, setCurrentPage, setSelectedJobId }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simulatingJobId, setSimulatingJobId] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const [applyingJobId, setApplyingJobId] = useState(null);

  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await api.getJobs();
        setJobs(res.jobs || []);
      } catch (err) {
        console.error("Error loading jobs:", err);
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, []);

  const handleSimulateMatch = async (jobId) => {
    setSimulatingJobId(jobId);
    setSimResult(null);
    try {
      const res = await api.evaluateMatching(jobId, user?.candidate_id || 1);
      setSimResult(res);
    } catch (err) {
      alert("Error testing match: " + err.message);
    } finally {
      setSimulatingJobId(null);
    }
  };

  const handleApply = async (jobId) => {
    setApplyingJobId(jobId);
    try {
      const res = await api.applyForJob(jobId, user?.candidate_id || 1);
      if (res.match_result?.evaluation?.is_eligible) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
      alert(`Application evaluated! Status: ${res.match_result?.evaluation?.eligibility_status} (${res.match_result?.evaluation?.match_score}%)`);
      if (setSelectedJobId) setSelectedJobId(jobId);
      setCurrentPage("my-match-results");
    } catch (err) {
      alert("Error submitting application: " + err.message);
    } finally {
      setApplyingJobId(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
            Job Market & Logic Matching
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
            Compatibility Simulator
          </span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Available Job Positions</h1>
        <p className="text-xs text-slate-500">
          Browse open listings, preview instant First-Order Logic compatibility, and apply.
        </p>
      </div>

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {jobs.map((job) => (
          <div key={job.id} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400">{job.company}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold">
                  {job.education_req} · {job.min_exp_years}+ yrs
                </span>
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {job.description}
              </p>

              {/* Skills Tags */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400">Required Competencies</p>
                <div className="flex flex-wrap gap-1">
                  {job.required_skills?.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-50 text-rose-700 border border-rose-100 font-semibold">
                      {s}
                    </span>
                  ))}
                  {job.preferred_skills?.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-50 text-purple-700 border border-purple-100">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                onClick={() => handleSimulateMatch(job.id)}
                disabled={simulatingJobId === job.id}
                className="px-3.5 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition flex items-center space-x-1.5"
              >
                <Binary className="w-3.5 h-3.5 text-indigo-600" />
                <span>{simulatingJobId === job.id ? "Simulating..." : "Test Compatibility"}</span>
              </button>

              <button
                onClick={() => handleApply(job.id)}
                disabled={applyingJobId === job.id}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition shadow-sm flex items-center space-x-1.5"
              >
                <span>{applyingJobId === job.id ? "Evaluating..." : "Apply with Logic Match"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Simulator Result Modal */}
      {simResult && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-indigo-600 uppercase">
                  Compatibility Simulator
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {simResult.job?.title} Match Result
                </h3>
              </div>
              <button
                onClick={() => setSimResult(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Score Banner */}
            <div className={`p-4 rounded-2xl border flex items-center justify-between ${
              simResult.evaluation?.is_eligible
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-rose-50 border-rose-200 text-rose-900"
            }`}>
              <div>
                <p className="text-xs font-bold uppercase">Estimated Match Status</p>
                <p className="text-base font-extrabold">{simResult.evaluation?.eligibility_status}</p>
              </div>
              <span className="text-2xl font-mono font-extrabold">{simResult.evaluation?.match_score}%</span>
            </div>

            {/* Atomic truth values */}
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs font-mono">
              {simResult.evaluation?.atomic_conditions?.map((c, i) => (
                <div key={i} className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-slate-700">{c.symbol}: {c.requirement_name} ({c.candidate_value})</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${c.truth_value ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                    {c.truth_value ? "TRUE" : "FALSE"}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {simResult.evaluation?.explanation}
            </p>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSimResult(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const jId = simResult.job?.id;
                  setSimResult(null);
                  handleApply(jId);
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-sm"
              >
                Apply for Position
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
