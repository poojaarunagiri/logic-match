import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import {
  Briefcase,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  PlusCircle,
  Brain,
  SearchCode,
  ArrowRight,
  TrendingUp,
  FileBarChart,
  Layers,
  Sparkles
} from "lucide-react";

export function RecruiterDashboard({ setCurrentPage, setSelectedJobId, setSelectedCandidateId }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getRecruiterSummary();
        setSummary(res);
      } catch (err) {
        console.error("Error loading recruiter dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <Brain className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-xs font-mono text-slate-500">Loading Discrete Logic Dashboard...</p>
        </div>
      </div>
    );
  }

  const metrics = summary?.metrics || {};
  const recentApplicants = summary?.recent_applicants || [];
  const topSkills = summary?.top_skills || [];
  const eduDist = summary?.education_distribution || [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
              Recruitment Analytics & Logic Engine
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
              Discrete Math Engine v2.0
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Recruiter Dashboard</h1>
          <p className="text-xs text-slate-500">
            Overview of applicant pools evaluated via First-Order Predicate Logic rules.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setCurrentPage("create-job")}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-md shadow-indigo-600/20 flex items-center space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Job</span>
          </button>
          <button
            onClick={() => setCurrentPage("predicate-explorer")}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition shadow-sm flex items-center space-x-1.5"
          >
            <Brain className="w-4 h-4 text-purple-600" />
            <span>Logic Explorer</span>
          </button>
        </div>
      </div>

      {/* 2. Top Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Total Active Jobs</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{metrics.total_jobs || 0}</p>
          <p className="text-[11px] text-slate-400 font-mono">Job Requirement Predicates</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Total Applicants</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{metrics.total_applications || 0}</p>
          <p className="text-[11px] text-slate-400 font-mono">Candidate Fact Universes</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Eligible (Truth = T)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-emerald-600">{metrics.eligible_candidates || 0}</p>
          <p className="text-[11px] text-emerald-600 font-medium">
            {metrics.logical_pass_rate}% Logical Pass Rate
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Not Eligible (Truth = F)</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-rose-600">{metrics.not_eligible_count || 0}</p>
          <p className="text-[11px] text-rose-500 font-medium">Missing Required Predicates</p>
        </div>
      </div>

      {/* 3. Recent Applicants Table with Predicate Proof Badges */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Applicant Evaluations</h2>
            <p className="text-xs text-slate-500">Live decision stream evaluated by Predicate Conjunction Rules</p>
          </div>
          <button
            onClick={() => setCurrentPage("applicants")}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center self-start sm:self-auto"
          >
            <span>View All Applicants</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-semibold">
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Target Job</th>
                <th className="py-3 px-4">Logical Score</th>
                <th className="py-3 px-4">Truth Valuation Status</th>
                <th className="py-3 px-4 text-right">Mathematical Explanation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentApplicants.map((app) => {
                const isEligible = app.status === "Eligible" || app.status === "Highly Eligible";
                const isPartial = app.status === "Partially Eligible";
                return (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {app.candidate_name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {app.job_title}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">
                      {app.match_score ? `${app.match_score}%` : "Pending"}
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
                        {app.status || "Pending"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          if (setSelectedJobId) setSelectedJobId(app.job_id);
                          if (setSelectedCandidateId) setSelectedCandidateId(app.candidate_id);
                          setCurrentPage("candidate-analysis");
                        }}
                        className="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition inline-flex items-center space-x-1"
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
      </div>

      {/* 4. Discrete Distribution Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Extracted Skills in Universe */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Extracted Skills in Candidate Universe
            </h3>
            <span className="text-[11px] font-mono text-slate-400">P(HasSkill) Frequency</span>
          </div>
          <div className="space-y-2">
            {topSkills.map((sk, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{sk.skill_name}</span>
                  <span className="font-mono text-slate-500">{sk.count} candidates</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                    style={{ width: `${Math.min(100, (sk.count / (metrics.total_candidates || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Education Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Candidate Academic Qualifications
            </h3>
            <span className="text-[11px] font-mono text-slate-400">HasDegree(x, d)</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {eduDist.map((ed, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-xs font-bold text-slate-900">{ed.education_degree}</span>
                <p className="text-lg font-extrabold text-indigo-600 font-mono">{ed.count}</p>
                <p className="text-[10px] text-slate-400">Satisfies Degree Predicate</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
