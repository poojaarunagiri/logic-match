import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { CheckSquare, CheckCircle2, XCircle, AlertCircle, SearchCode, ArrowRight, Briefcase } from "lucide-react";

export function MyApplicationsPage({ setCurrentPage, setSelectedJobId }) {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadApps() {
      try {
        const res = await api.getApplications({ candidate_id: user?.candidate_id || 1 });
        setApplications(res.applications || []);
      } catch (err) {
        console.error("Error loading my applications:", err);
      } finally {
        setLoading(false);
      }
    }
    loadApps();
  }, [user]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
            Application Status Tracker
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
            Truth Record
          </span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">My Applications & Statuses</h1>
        <p className="text-xs text-slate-500">
          Review recruitment decisions and inspect the exact mathematical proof for each job.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs font-mono text-slate-500">
          Loading application records...
        </div>
      ) : applications.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Applications Submitted</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You haven't applied to any positions yet. Explore available jobs and test your profile match!
          </p>
          <button
            onClick={() => setCurrentPage("available-jobs")}
            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition"
          >
            Browse Available Jobs
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-semibold">
                  <th className="py-3.5 px-4">Position</th>
                  <th className="py-3.5 px-4">Company</th>
                  <th className="py-3.5 px-4">Logical Score</th>
                  <th className="py-3.5 px-4">Eligibility Status</th>
                  <th className="py-3.5 px-4">Applied Date</th>
                  <th className="py-3.5 px-4 text-right">Explainable Proof</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => {
                  const isEligible = app.status === "Eligible" || app.status === "Highly Eligible";
                  const isPartial = app.status === "Partially Eligible";
                  return (
                    <tr key={app.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {app.job_title}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {app.job_company}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-indigo-600 text-sm">
                        {app.match_score ? `${app.match_score}%` : "Pending"}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            isEligible
                              ? "bg-emerald-100 text-emerald-800"
                              : isPartial
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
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
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                        {app.applied_at?.slice(0, 10) || "Recent"}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            if (setSelectedJobId) setSelectedJobId(app.job_id);
                            setCurrentPage("my-match-results");
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition inline-flex items-center space-x-1"
                        >
                          <SearchCode className="w-3.5 h-3.5" />
                          <span>View Proof Trace</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
