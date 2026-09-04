import React from "react";
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight, ShieldCheck, Sigma } from "lucide-react";

export function ProofCard({ evaluation, candidateName, jobTitle }) {
  if (!evaluation) return null;

  const {
    eligibility_status,
    is_eligible,
    match_score,
    atomic_conditions = [],
    formula_symbols,
    truth_eval_str,
    proof_steps = [],
    missing_predicates = [],
    explanation,
    score_breakdown,
  } = evaluation;

  const getStatusBadge = () => {
    switch (eligibility_status) {
      case "Highly Eligible":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Eligible":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Partially Eligible":
        return "bg-amber-100 text-amber-800 border-amber-300";
      default:
        return "bg-rose-100 text-rose-800 border-rose-300";
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Decision Conclusion */}
      <div className={`p-6 rounded-2xl border ${is_eligible ? "bg-gradient-to-r from-emerald-50/80 to-teal-50/80 border-emerald-200" : "bg-gradient-to-r from-rose-50/80 to-amber-50/80 border-rose-200"}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                Formal Decision Proof
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusBadge()}`}>
                {eligibility_status}
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {candidateName || "Candidate"} → {jobTitle || "Job Position"}
            </h2>
            <p className="text-xs text-slate-600">
              Mathematical Score: <span className="font-bold text-slate-900">{match_score}%</span> (Calculated via Predicate Valuation Matrix)
            </p>
          </div>

          <div className="flex items-center space-x-3 self-start md:self-auto">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg shadow-inner ${
              is_eligible ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
            }`}>
              {is_eligible ? "T" : "F"}
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase">Conclusion</p>
              <p className="text-sm font-mono font-bold text-slate-900">
                Eligible({candidateName || "c"}) = {is_eligible ? "TRUE" : "FALSE"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Atomic Proposition Valuation Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sigma className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Atomic Predicate Valuations (Discrete Truth Matrix)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-500">v : Predicates → {'{'}T, F{'}'}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-semibold">
                <th className="py-3 px-4">Symbol</th>
                <th className="py-3 px-4">Atomic Predicate</th>
                <th className="py-3 px-4">Requirement</th>
                <th className="py-3 px-4">Candidate Value</th>
                <th className="py-3 px-4 text-right">Truth Valuation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {atomic_conditions.map((cond, idx) => (
                <tr key={idx} className={cond.truth_value ? "hover:bg-slate-50/50" : "bg-rose-50/40 hover:bg-rose-50/70"}>
                  <td className="py-3 px-4 font-mono font-bold text-indigo-600">
                    {cond.symbol}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700 font-medium">
                    {cond.predicate}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    <span className="font-semibold text-slate-800">{cond.requirement_name}</span>
                    <span className="text-[10px] text-slate-400 block">{cond.requirement_type}</span>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800">
                    {cond.candidate_value}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-mono font-bold ${
                      cond.truth_value ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                    }`}>
                      {cond.truth_value ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mr-1" /> : <XCircle className="w-3.5 h-3.5 text-rose-600 mr-1" />}
                      {cond.truth_value ? "TRUE (T)" : "FALSE (F)"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Formal Step-by-Step Proof Trace */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-purple-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Step-by-Step Formal Mathematical Proof
          </h3>
        </div>

        <div className="space-y-3 font-mono text-xs">
          {proof_steps.map((step, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center space-x-2 text-indigo-700 font-bold mb-1">
                <span className="px-2 py-0.5 rounded bg-indigo-100 text-[10px]">Step {step.step}</span>
                <span>{step.title}</span>
              </div>
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                {step.content}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Missing Predicates & Root-Cause Rejection Analysis (If Rejected / Partial) */}
      {missing_predicates.length > 0 && (
        <div className="bg-rose-50/60 rounded-2xl border border-rose-200 p-5 space-y-3">
          <div className="flex items-center space-x-2 text-rose-700">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Formal Negations & Root Cause of Rejection (¬P Analysis)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {missing_predicates.map((item, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white border border-rose-200 shadow-sm">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-mono">
                    {item.predicate}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold">{item.type}</span>
                </div>
                <p className="text-xs text-slate-700 leading-snug">{item.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Natural Language & Discrete Explanation */}
      <div className="bg-gradient-to-br from-indigo-50/60 to-purple-50/60 rounded-2xl border border-indigo-100 p-5 space-y-2">
        <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider">
          System Explanation Summary
        </h4>
        <p className="text-xs text-slate-700 leading-relaxed">
          {explanation}
        </p>
      </div>
    </div>
  );
}
