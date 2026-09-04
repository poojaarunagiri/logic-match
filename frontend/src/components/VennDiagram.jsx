import React, { useState } from "react";
import { Layers, CheckCircle, XCircle, Info, Sparkles } from "lucide-react";

export function VennDiagram({ setTheoryData }) {
  const [activeZone, setActiveZone] = useState("intersection");

  if (!setTheoryData) return null;

  const {
    sets = { R: [], C: [], P: [] },
    cardinalities = {},
    operations = {},
    relations = {},
    latex_formulas = {},
  } = setTheoryData;

  const R = sets.R || [];
  const C = sets.C || [];
  const intersection_req = operations.intersection_req || [];
  const difference_req = operations.difference_req || [];
  const additional_skills = operations.additional_skills || [];
  const union_all = operations.union_all || [];

  return (
    <div className="space-y-6">
      {/* 1. Header Metrics Card */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-100">
          <p className="text-[11px] font-bold text-indigo-600 uppercase">|R| Required Set</p>
          <p className="text-xl font-extrabold text-indigo-900">{cardinalities.card_R || R.length}</p>
          <p className="text-[10px] text-indigo-400">Total Mandatory</p>
        </div>
        <div className="p-3.5 rounded-xl bg-purple-50/80 border border-purple-100">
          <p className="text-[11px] font-bold text-purple-600 uppercase">|C| Candidate Set</p>
          <p className="text-xl font-extrabold text-purple-900">{cardinalities.card_C || C.length}</p>
          <p className="text-[10px] text-purple-400">Resume Skills</p>
        </div>
        <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-100">
          <p className="text-[11px] font-bold text-emerald-600 uppercase">|R ∩ C| Satisfied</p>
          <p className="text-xl font-extrabold text-emerald-900">{intersection_req.length}</p>
          <p className="text-[10px] text-emerald-500">Intersection Size</p>
        </div>
        <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-100">
          <p className="text-[11px] font-bold text-amber-600 uppercase">Jaccard Index J(R,C)</p>
          <p className="text-xl font-extrabold text-amber-900">{relations.jaccard_similarity || 0}</p>
          <p className="text-[10px] text-amber-500">{relations.jaccard_percentage || 0}% Overlap</p>
        </div>
      </div>

      {/* 2. Visual Venn Diagram SVG */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Interactive 2-Set Venn Diagram (R vs C)
            </h3>
          </div>
          <span className="text-[11px] font-mono font-semibold text-slate-500">
            {relations.is_subset_R_in_C ? "R ⊆ C (Full Coverage)" : "R ⊄ C (Partial / Missing)"}
          </span>
        </div>

        <div className="relative flex flex-col items-center justify-center p-4 bg-slate-50/70 rounded-xl border border-slate-200/60">
          <svg viewBox="0 0 500 280" className="w-full max-w-lg h-auto">
            <defs>
              {/* Gradients */}
              <linearGradient id="gradR" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#818cf8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.6" />
              </linearGradient>
              <linearGradient id="gradC" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#c084fc" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0.6" />
              </linearGradient>
            </defs>

            {/* Circle R (Required Skills) */}
            <circle
              cx="190"
              cy="140"
              r="105"
              fill="url(#gradR)"
              stroke="#4f46e5"
              strokeWidth="2.5"
              className="cursor-pointer transition-all hover:opacity-90"
              onClick={() => setActiveZone("difference")}
            />

            {/* Circle C (Candidate Skills) */}
            <circle
              cx="310"
              cy="140"
              r="105"
              fill="url(#gradC)"
              stroke="#9333ea"
              strokeWidth="2.5"
              className="cursor-pointer transition-all hover:opacity-90"
              onClick={() => setActiveZone("extra")}
            />

            {/* Labels */}
            <text x="130" y="55" fill="#4338ca" fontSize="13" fontWeight="bold" fontFamily="Inter, sans-serif">
              Set R (Required)
            </text>
            <text x="310" y="55" fill="#7e22ce" fontSize="13" fontWeight="bold" fontFamily="Inter, sans-serif">
              Set C (Candidate)
            </text>

            {/* Counts on SVG */}
            {/* Left difference R \ C */}
            <text x="145" y="145" fill="#1e1b4b" fontSize="14" fontWeight="bold" textAnchor="middle">
              {difference_req.length}
            </text>
            <text x="145" y="165" fill="#4338ca" fontSize="10" textAnchor="middle">
              R \ C (Missing)
            </text>

            {/* Center intersection R ∩ C */}
            <text x="250" y="145" fill="#1e1b4b" fontSize="16" fontWeight="extrabold" textAnchor="middle">
              {intersection_req.length}
            </text>
            <text x="250" y="165" fill="#065f46" fontSize="10" fontWeight="bold" textAnchor="middle">
              R ∩ C (Satisfied)
            </text>

            {/* Right difference C \ R */}
            <text x="355" y="145" fill="#1e1b4b" fontSize="14" fontWeight="bold" textAnchor="middle">
              {additional_skills.length}
            </text>
            <text x="355" y="165" fill="#7e22ce" fontSize="10" textAnchor="middle">
              C \ R (Extra)
            </text>
          </svg>

          {/* Tab Selector for Skill Details */}
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => setActiveZone("intersection")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeZone === "intersection" ? "bg-emerald-600 text-white shadow-sm" : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              R ∩ C ({intersection_req.length} Satisfied)
            </button>
            <button
              onClick={() => setActiveZone("difference")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeZone === "difference" ? "bg-rose-600 text-white shadow-sm" : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              R \ C ({difference_req.length} Missing)
            </button>
            <button
              onClick={() => setActiveZone("extra")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeZone === "extra" ? "bg-purple-600 text-white shadow-sm" : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              C \ R ({additional_skills.length} Additional)
            </button>
          </div>
        </div>

        {/* 3. Skill Chips in Selected Zone */}
        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 uppercase">
              {activeZone === "intersection" && "Common Skills (R ∩ C)"}
              {activeZone === "difference" && "Missing Required Skills (R \\ C)"}
              {activeZone === "extra" && "Candidate Extra Skills (C \\ R)"}
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {activeZone === "intersection" && latex_formulas.intersection}
              {activeZone === "difference" && latex_formulas.difference}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {activeZone === "intersection" && (
              intersection_req.length > 0 ? (
                intersection_req.map((s, i) => (
                  <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">∅ (Empty Set — No matching required skills)</span>
              )
            )}

            {activeZone === "difference" && (
              difference_req.length > 0 ? (
                difference_req.map((s, i) => (
                  <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
                    <XCircle className="w-3.5 h-3.5 mr-1 text-rose-600" />
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-emerald-600 font-semibold">∅ (Empty Set — Zero missing skills! All required competencies satisfied.)</span>
              )
            )}

            {activeZone === "extra" && (
              additional_skills.length > 0 ? (
                additional_skills.map((s, i) => (
                  <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                    <Sparkles className="w-3.5 h-3.5 mr-1 text-purple-600" />
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No extra skills outside job requirement</span>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
