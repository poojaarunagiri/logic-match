import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { Briefcase, Users, PlusCircle, Trash2, Eye, CheckCircle2, XCircle, Binary, SearchCode, Power } from "lucide-react";

export function ManageJobsPage({ setCurrentPage, setSelectedJobId }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await api.getJobs();
      setJobs(res.jobs || []);
    } catch (err) {
      console.error("Error loading jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleToggleStatus = async (jobId, currentStatus) => {
    try {
      await api.toggleJobStatus(jobId, !currentStatus);
      loadJobs();
    } catch (err) {
      alert("Error updating status: " + err.message);
    }
  };

  const handleDelete = async (jobId) => {
    if (window.confirm("Are you sure you want to delete this job and its predicates?")) {
      try {
        await api.deleteJob(jobId);
        loadJobs();
      } catch (err) {
        alert("Error deleting job: " + err.message);
      }
    }
  };

  const handleInspect = async (jobId) => {
    try {
      const res = await api.getJob(jobId);
      setSelectedJob(res.job);
    } catch (err) {
      alert("Error inspecting job: " + err.message);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
            Screening Profiles & Predicates
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Manage Jobs</h1>
          <p className="text-xs text-slate-500">
            View active job listings, inspect logical rules, and screen applicants.
          </p>
        </div>

        <button
          onClick={() => setCurrentPage("create-job")}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-md shadow-indigo-600/20 flex items-center space-x-1.5 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create New Job</span>
        </button>
      </div>

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {jobs.map((job) => (
          <div
            key={job.id}
            className={`p-6 rounded-2xl bg-white border shadow-sm transition space-y-4 flex flex-col justify-between ${
              job.is_active ? "border-slate-200" : "border-slate-200 opacity-60"
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-600 uppercase font-mono">Job #{job.id}</span>
                <div className="flex items-center space-x-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      job.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {job.is_active ? "Active" : "Paused"}
                  </span>
                  <button
                    onClick={() => handleToggleStatus(job.id, job.is_active)}
                    className="text-slate-400 hover:text-slate-700"
                    title="Toggle active"
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                <p className="text-xs font-semibold text-slate-500">{job.company}</p>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {job.description}
              </p>

              {/* Requirements summary */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Education: <strong className="text-slate-800">{job.education_req}</strong></span>
                  <span>Min Exp: <strong className="text-slate-800">{job.min_exp_years} Years</strong></span>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {job.required_skills?.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-50 text-rose-700 border border-rose-100 font-semibold">
                      Req: {s}
                    </span>
                  ))}
                  {job.preferred_skills?.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-50 text-purple-700 border border-purple-100">
                      Pref: {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-3 text-xs font-mono">
                <span className="text-slate-500">
                  Applicants: <strong className="text-slate-800 font-bold">{job.applicant_count || 0}</strong>
                </span>
                <span className="text-emerald-600">
                  Eligible: <strong className="font-bold">{job.eligible_count || 0}</strong>
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleInspect(job.id)}
                  className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                  title="Inspect Predicate Rules"
                >
                  <Binary className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (setSelectedJobId) setSelectedJobId(job.id);
                    setCurrentPage("matching-results");
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition flex items-center space-x-1"
                >
                  <SearchCode className="w-3.5 h-3.5" />
                  <span>Leaderboard</span>
                </button>
                <button
                  onClick={() => handleDelete(job.id)}
                  className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 transition"
                  title="Delete Job"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Predicate Inspection Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-indigo-600 uppercase">
                  Formal Logic Definition
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selectedJob.title} Predicates</h3>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Predicate List */}
            <div className="space-y-3 font-mono text-xs">
              <h4 className="text-xs font-bold text-slate-700 uppercase">Compiled Job Predicates (Facts)</h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {selectedJob.predicates?.map((p) => (
                  <div key={p.id} className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="text-indigo-700 font-semibold">{p.predicate_type}(Job{selectedJob.id}, {p.argument2})</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">TRUE</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Logic Rules List */}
            <div className="space-y-3 font-mono text-xs">
              <h4 className="text-xs font-bold text-slate-700 uppercase">Discrete Inference Rules</h4>
              <div className="space-y-2">
                {selectedJob.logic_rules?.map((r) => (
                  <div key={r.id} className="p-3 rounded-xl bg-slate-900 text-slate-200 space-y-1">
                    <span className="text-[10px] text-purple-400 font-bold uppercase">{r.rule_name}</span>
                    <p className="text-indigo-300 font-bold">{r.rule_formula}</p>
                    <p className="text-[11px] text-slate-400 font-sans">{r.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-right">
              <button
                onClick={() => setSelectedJob(null)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
