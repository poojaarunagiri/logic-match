import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { Award, Briefcase, SearchCode, CheckCircle2, XCircle, AlertCircle, TrendingUp, Trophy, ArrowRight } from "lucide-react";

export function MatchingResultsPage({ initialJobId, setCurrentPage, setSelectedJobId, setSelectedCandidateId }) {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobIdLocal] = useState(initialJobId || 1);
  const [rankedCandidates, setRankedCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await api.getJobs();
        setJobs(res.jobs || []);
        if (!initialJobId && res.jobs?.length > 0) {
          setSelectedJobIdLocal(res.jobs[0].id);
        }
      } catch (err) {
        console.error("Error loading jobs:", err);
      }
    }
    loadJobs();
  }, [initialJobId]);

  useEffect(() => {
    async function loadRanked() {
      if (!selectedJobId) return;
      setLoading(true);
      try {
        const res = await api.getJobRankedCandidates(selectedJobId);
        setRankedCandidates(res.ranked_candidates || []);
      } catch (err) {
        console.error("Error loading ranked candidates:", err);
      } finally {
        setLoading(false);
      }
    }
    loadRanked();
  }, [selectedJobId]);

  const currentJob = jobs.find((j) => j.id === Number(selectedJobId));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
              Deterministic Ranking Algorithm
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
              Ranked Leaderboard
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Candidate Matching & Rankings</h1>
          <p className="text-xs text-slate-500">
            Transparently ranked candidate leaderboard calculated via Predicate Logic satisfiability.
          </p>
        </div>

        {/* Job Dropdown Selector */}
        <div className="flex items-center space-x-2">
          <label className="text-xs font-bold text-slate-700 uppercase">Select Job:</label>
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobIdLocal(Number(e.target.value))}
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

      {/* Leaderboard Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Rankings for: {currentJob?.title || "Position"}
            </h2>
            <p className="text-xs text-slate-500">
              Ranked strictly by mathematical evaluation matrix. Total applicants: {rankedCandidates.length}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-slate-500">
            Calculating Discrete Logic Rankings...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-semibold">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4">Degree & Exp</th>
                  <th className="py-3 px-4">Logic Score</th>
                  <th className="py-3 px-4">Suitability Tier</th>
                  <th className="py-3 px-4 text-right">Proof Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rankedCandidates.map((cand) => {
                  const isEligible = cand.eligibility_status === "Eligible" || cand.eligibility_status === "Highly Eligible";
                  const isPartial = cand.eligibility_status === "Partially Eligible";
                  return (
                    <tr key={cand.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono font-extrabold text-sm text-slate-800">
                        {cand.rank === 1 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold">
                            🥇 #1
                          </span>
                        ) : cand.rank === 2 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 font-bold">
                            🥈 #2
                          </span>
                        ) : cand.rank === 3 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold">
                            🥉 #3
                          </span>
                        ) : (
                          <span className="text-slate-500 font-bold">#{cand.rank}</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{cand.full_name}</p>
                        <p className="text-[11px] text-slate-500">{cand.email}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-700">{cand.education_degree}</span>
                        <span className="text-[11px] text-slate-400 block">{cand.experience_years} Years Exp</span>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-extrabold text-base text-indigo-600">
                        {cand.match_score}%
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            isEligible
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              : isPartial
                              ? "bg-amber-100 text-amber-800 border border-amber-200"
                              : "bg-rose-100 text-rose-800 border border-rose-200"
                          }`}
                        >
                          {isEligible ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                          ) : isPartial ? (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 mr-1" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-600 mr-1" />
                          )}
                          {cand.eligibility_status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            if (setSelectedJobId) setSelectedJobId(selectedJobId);
                            if (setSelectedCandidateId) setSelectedCandidateId(cand.candidate_id);
                            setCurrentPage("candidate-analysis");
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition inline-flex items-center space-x-1"
                        >
                          <SearchCode className="w-3.5 h-3.5" />
                          <span>Why This Candidate?</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
