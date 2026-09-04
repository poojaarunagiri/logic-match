import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { Users, Filter, CheckCircle2, XCircle, AlertCircle, SearchCode, UserCheck, ShieldCheck } from "lucide-react";

export function ApplicantsPage({ setCurrentPage, setSelectedJobId, setSelectedCandidateId }) {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJobFilter, setSelectedJobFilter] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([
        api.getJobs(),
        api.getApplications({ job_id: selectedJobFilter, status: selectedStatusFilter })
      ]);
      setJobs(jobsRes.jobs || []);
      setApplications(appsRes.applications || []);
    } catch (err) {
      console.error("Error loading applicants:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedJobFilter, selectedStatusFilter]);

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      await api.updateApplicationStatus(appId, newStatus);
      loadData();
    } catch (err) {
      alert("Error updating application: " + err.message);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
            Screened Candidate Stream
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Applicants & Evaluation Records</h1>
          <p className="text-xs text-slate-500">
            Review candidates matched against job criteria using First-Order Predicate Logic.
          </p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-700 uppercase">Filter:</span>
          </div>

          {/* Job Filter */}
          <select
            value={selectedJobFilter}
            onChange={(e) => setSelectedJobFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Jobs ({jobs.length})</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Eligibility Statuses</option>
            <option value="Highly Eligible">Highly Eligible (100% Required + Preferred)</option>
            <option value="Eligible">Eligible (100% Required)</option>
            <option value="Partially Eligible">Partially Eligible</option>
            <option value="Not Eligible">Not Eligible (Missing Predicates)</option>
            <option value="Shortlisted">Shortlisted</option>
          </select>
        </div>

        <span className="text-xs font-mono text-slate-500">
          Showing {applications.length} evaluated applications
        </span>
      </div>

      {/* Applicants Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-semibold">
                <th className="py-3.5 px-4">Candidate</th>
                <th className="py-3.5 px-4">Position</th>
                <th className="py-3.5 px-4">Qualifications</th>
                <th className="py-3.5 px-4">Logic Score</th>
                <th className="py-3.5 px-4">Truth Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => {
                const isEligible = app.status === "Eligible" || app.status === "Highly Eligible";
                const isPartial = app.status === "Partially Eligible";
                return (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-bold text-slate-900">{app.candidate_name}</p>
                        <p className="text-[11px] text-slate-500">{app.candidate_email}</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800">{app.job_title}</span>
                      <span className="text-[10px] text-slate-400 block">{app.job_company}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-mono font-semibold text-indigo-700">{app.candidate_degree}</span>
                      <span className="text-[11px] text-slate-500 block">{app.candidate_exp} Years Exp</span>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-extrabold text-indigo-600 text-sm">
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
                        {app.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          if (setSelectedJobId) setSelectedJobId(app.job_id);
                          if (setSelectedCandidateId) setSelectedCandidateId(app.candidate_id);
                          setCurrentPage("candidate-analysis");
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition inline-flex items-center space-x-1"
                      >
                        <SearchCode className="w-3.5 h-3.5" />
                        <span>Why This Candidate?</span>
                      </button>

                      {app.status !== "Shortlisted" && (
                        <button
                          onClick={() => handleUpdateStatus(app.id, "Shortlisted")}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
                        >
                          Shortlist
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
