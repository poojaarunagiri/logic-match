import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { FileBarChart, Printer, Download, Briefcase, Users, CheckCircle2, XCircle, AlertCircle, Award } from "lucide-react";

export function ReportsPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(1);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await api.getJobs();
        setJobs(res.jobs || []);
        if (res.jobs?.length > 0) {
          setSelectedJobId(res.jobs[0].id);
        }
      } catch (err) {
        console.error("Error loading jobs for reports:", err);
      }
    }
    loadJobs();
  }, []);

  useEffect(() => {
    async function loadJobReport() {
      if (!selectedJobId) return;
      setLoading(true);
      try {
        const res = await api.getJobReport(selectedJobId);
        setReportData(res);
      } catch (err) {
        console.error("Error loading report data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadJobReport();
  }, [selectedJobId]);

  const handlePrint = () => {
    window.print();
  };

  const job = reportData?.job;
  const total = reportData?.total_applicants || 0;
  const eligible = reportData?.eligible_count || 0;
  const partial = reportData?.partial_count || 0;
  const notEligible = reportData?.not_eligible_count || 0;
  const applicants = reportData?.applicants || [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
            Discrete Mathematics Screening Report
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Hiring & Matching Audit Report</h1>
          <p className="text-xs text-slate-500">
            Executive mathematical screening audit with formal truth distributions.
          </p>
        </div>

        <div className="flex items-center space-x-3">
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

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-sm flex items-center space-x-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs font-mono text-slate-500">
          Generating Screening Audit Report...
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1. Job Metadata Card */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase font-mono">Position Audit</span>
                <h2 className="text-xl font-extrabold text-slate-900">{job?.title}</h2>
                <p className="text-xs text-slate-500">{job?.company}</p>
              </div>
              <div className="text-right text-xs font-mono text-slate-500">
                <p>Required Degree: <strong className="text-slate-800">{job?.education_req}</strong></p>
                <p>Min Experience: <strong className="text-slate-800">{job?.min_exp_years} Years</strong></p>
              </div>
            </div>

            {/* 4 Eligibility Status Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase">Total Applicants</p>
                <p className="text-2xl font-extrabold text-slate-900">{total}</p>
                <p className="text-[10px] text-slate-400">Evaluated Candidates</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <p className="text-xs font-bold text-emerald-700 uppercase">Eligible (Truth = T)</p>
                <p className="text-2xl font-extrabold text-emerald-700">{eligible}</p>
                <p className="text-[10px] text-emerald-600">{total ? Math.round((eligible / total) * 100) : 0}% of Total Pool</p>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-xs font-bold text-amber-700 uppercase">Partially Eligible</p>
                <p className="text-2xl font-extrabold text-amber-700">{partial}</p>
                <p className="text-[10px] text-amber-600">Minor Skill Gaps</p>
              </div>
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                <p className="text-xs font-bold text-rose-700 uppercase">Not Eligible</p>
                <p className="text-2xl font-extrabold text-rose-700">{notEligible}</p>
                <p className="text-[10px] text-rose-600">Missing Core Predicates</p>
              </div>
            </div>
          </div>

          {/* 2. Visual Distribution Bars */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Discrete Eligibility Proportion
            </h3>

            <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex">
              <div
                style={{ width: `${total ? (eligible / total) * 100 : 0}%` }}
                className="bg-emerald-500 h-full"
                title={`Eligible: ${eligible}`}
              />
              <div
                style={{ width: `${total ? (partial / total) * 100 : 0}%` }}
                className="bg-amber-500 h-full"
                title={`Partial: ${partial}`}
              />
              <div
                style={{ width: `${total ? (notEligible / total) * 100 : 0}%` }}
                className="bg-rose-500 h-full"
                title={`Not Eligible: ${notEligible}`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-600 pt-1">
              <span className="flex items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5" />
                Eligible ({eligible})
              </span>
              <span className="flex items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 mr-1.5" />
                Partially Eligible ({partial})
              </span>
              <span className="flex items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 mr-1.5" />
                Not Eligible ({notEligible})
              </span>
            </div>
          </div>

          {/* 3. Applicant List in Report */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Audited Candidate Records
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-semibold">
                    <th className="py-2.5 px-3">Candidate</th>
                    <th className="py-2.5 px-3">Degree & Exp</th>
                    <th className="py-2.5 px-3">Match Score</th>
                    <th className="py-2.5 px-3">Truth Status</th>
                    <th className="py-2.5 px-3">Audit Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applicants.map((a, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3 px-3 font-bold text-slate-800">{a.full_name}</td>
                      <td className="py-3 px-3 text-slate-600">{a.education_degree}, {a.experience_years} yrs</td>
                      <td className="py-3 px-3 font-mono font-bold text-indigo-600">{a.match_score}%</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          a.eligibility_status === "Eligible" || a.eligibility_status === "Highly Eligible"
                            ? "bg-emerald-100 text-emerald-800"
                            : a.eligibility_status === "Partially Eligible"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}>
                          {a.eligibility_status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[11px] text-slate-500">
                        {a.eligibility_status === "Not Eligible" ? "Violates Required Conjunction" : "All Core Conditions Satisfied"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
