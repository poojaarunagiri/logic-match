import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import {
  UserCheck,
  Briefcase,
  CheckSquare,
  Upload,
  SearchCode,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Binary
} from "lucide-react";

export function CandidateDashboard({ setCurrentPage, setSelectedJobId }) {
  const { user } = useAuth();
  const [candidate, setCandidate] = useState(null);
  const [applications, setApplications] = useState([]);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCandidateData() {
      try {
        const [candRes, appsRes, jobsRes] = await Promise.all([
          api.getCandidate(user?.candidate_id || 1),
          api.getApplications({ candidate_id: user?.candidate_id || 1 }),
          api.getJobs()
        ]);
        setCandidate(candRes.candidate || {});
        setApplications(appsRes.applications || []);
        setAvailableJobs(jobsRes.jobs || []);
      } catch (err) {
        console.error("Error loading candidate dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    loadCandidateData();
  }, [user]);

  if (loading) {
    return (
      <div className="p-8 text-center text-xs font-mono text-slate-500">
        Loading Candidate Profile & Logical Predicates...
      </div>
    );
  }

  const eligibleApps = applications.filter((a) => a.status === "Eligible" || a.status === "Highly Eligible").length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* 1. Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 text-white rounded-3xl p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase font-bold text-indigo-200 tracking-wider">
              Candidate Decision Portal
            </span>
            <h1 className="text-3xl font-extrabold">Welcome back, {candidate?.full_name || user?.name}!</h1>
            <p className="text-xs text-indigo-100 max-w-xl leading-relaxed">
              Your profile is mathematically indexed. Explore positions with instant logic matching and transparent eligibility explanations.
            </p>
          </div>

          <button
            onClick={() => setCurrentPage("resume-upload")}
            className="px-5 py-3 rounded-xl bg-white text-indigo-700 text-xs font-bold hover:bg-indigo-50 transition shadow-lg flex items-center space-x-2 self-start sm:self-auto"
          >
            <Upload className="w-4 h-4" />
            <span>Upload New Resume</span>
          </button>
        </div>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">My Applications</span>
          <p className="text-3xl font-extrabold text-slate-900">{applications.length}</p>
          <p className="text-[11px] text-slate-400">Total Positions Applied</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Eligible Matches</span>
          <p className="text-3xl font-extrabold text-emerald-600">{eligibleApps}</p>
          <p className="text-[11px] text-emerald-600 font-medium">Core Conjunctions Satisfied</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Profile Predicates</span>
          <p className="text-3xl font-extrabold text-indigo-600">{candidate?.skills?.length || 0}</p>
          <p className="text-[11px] text-slate-400">HasSkill(x, s) Facts Registered</p>
        </div>
      </div>

      {/* 3. My Applications List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">My Application Evaluations</h2>
            <p className="text-xs text-slate-500">Track application statuses and mathematical proofs</p>
          </div>
          <button
            onClick={() => setCurrentPage("my-applications")}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>

        {applications.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            No applications submitted yet. Browse available jobs below to test your profile compatibility!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {applications.slice(0, 4).map((app) => {
              const isEligible = app.status === "Eligible" || app.status === "Highly Eligible";
              const isPartial = app.status === "Partially Eligible";
              return (
                <div key={app.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">{app.job_title}</h3>
                    <p className="text-[11px] text-slate-500">{app.job_company}</p>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-mono font-bold text-indigo-600">
                      Score: {app.match_score}%
                    </span>

                    <span
                      className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isEligible
                          ? "bg-emerald-100 text-emerald-800"
                          : isPartial
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {app.status}
                    </span>

                    <button
                      onClick={() => {
                        if (setSelectedJobId) setSelectedJobId(app.job_id);
                        setCurrentPage("my-match-results");
                      }}
                      className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold hover:bg-indigo-100 border border-indigo-200 transition"
                    >
                      View Proof
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Available Jobs to Apply */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recommended Jobs</h2>
            <p className="text-xs text-slate-500">Positions you can evaluate against your logical facts</p>
          </div>
          <button
            onClick={() => setCurrentPage("available-jobs")}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center"
          >
            <span>Explore All</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {availableJobs.slice(0, 3).map((job) => (
            <div key={job.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-400">{job.company}</span>
                <h3 className="text-xs font-bold text-slate-900">{job.title}</h3>
                <p className="text-[11px] text-slate-500 line-clamp-2">{job.description}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200/60">
                <div className="flex flex-wrap gap-1">
                  {job.required_skills?.slice(0, 3).map((s, idx) => (
                    <span key={idx} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white text-slate-700 border border-slate-200">
                      {s}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => {
                    if (setSelectedJobId) setSelectedJobId(job.id);
                    setCurrentPage("available-jobs");
                  }}
                  className="w-full py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition"
                >
                  Test Match & Apply
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
