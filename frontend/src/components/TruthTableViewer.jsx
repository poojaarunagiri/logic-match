import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { Table, CheckCircle2, XCircle, Info, Sparkles } from "lucide-react";

export function TruthTableViewer() {
  const [selectedFormula, setSelectedFormula] = useState("AND");
  const [tableData, setTableData] = useState(null);
  const [loading, setLoading] = useState(false);

  const formulas = [
    { id: "AND", label: "P ∧ Q (Conjunction)", desc: "Skills Satisfied" },
    { id: "OR", label: "P ∨ Q (Disjunction)", desc: "Degree Alternatives" },
    { id: "NOT", label: "¬P (Negation)", desc: "Missing Skill" },
    { id: "IMPLICATION", label: "P → Q (Conditional)", desc: "Skill Implication" },
    { id: "BICONDITIONAL", label: "P ↔ Q (Equivalence)", desc: "Exact Match" },
    { id: "XOR", label: "P ⊕ Q (Exclusive OR)", desc: "Mutually Exclusive" },
    { id: "ELIGIBILITY_RULE", label: "(P ∧ Q ∧ R) → S", desc: "Full Screening Rule" },
  ];

  useEffect(() => {
    async function loadTable() {
      setLoading(true);
      try {
        const data = await api.getTruthTable(selectedFormula);
        setTableData(data);
      } catch (err) {
        console.error("Error loading truth table:", err);
      } finally {
        setLoading(false);
      }
    }
    loadTable();
  }, [selectedFormula]);

  return (
    <div className="space-y-6">
      {/* 1. Formula Picker Buttons */}
      <div className="flex flex-wrap gap-2">
        {formulas.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelectedFormula(f.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex flex-col items-start ${
              selectedFormula === f.id
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span className="font-mono font-bold">{f.label}</span>
            <span className={`text-[10px] ${selectedFormula === f.id ? "text-indigo-200" : "text-slate-400"}`}>
              {f.desc}
            </span>
          </button>
        ))}
      </div>

      {/* 2. Truth Table Result */}
      {tableData && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-sm font-bold text-indigo-700">{tableData.formula_symbol}</span>
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                  {tableData.classification}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{tableData.description}</p>
            </div>
            <span className="text-xs font-mono text-slate-400">2^{tableData.variables.length} = {tableData.total_rows} Rows</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 font-bold font-mono">
                  {tableData.variables.map((v) => (
                    <th key={v} className="py-3 px-5 text-center">
                      {v}
                    </th>
                  ))}
                  <th className="py-3 px-5 text-right font-bold text-indigo-700">
                    Output: {tableData.formula_symbol}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {tableData.rows.map((row, idx) => (
                  <tr
                    key={idx}
                    className={`transition-colors ${
                      row.result ? "bg-emerald-50/30 hover:bg-emerald-50/60" : "hover:bg-slate-50"
                    }`}
                  >
                    {tableData.variables.map((v) => (
                      <td key={v} className="py-3 px-5 text-center">
                        <span
                          className={`inline-block w-7 py-0.5 rounded text-xs font-bold text-center ${
                            row[v] ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {row[v] ? "T" : "F"}
                        </span>
                      </td>
                    ))}
                    <td className="py-3 px-5 text-right font-bold">
                      <span
                        className={`inline-flex items-center space-x-1 px-3 py-1 rounded-md text-xs font-bold ${
                          row.result
                            ? "bg-emerald-600 text-white shadow-sm"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {row.result ? <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> : <XCircle className="w-3.5 h-3.5 mr-1" />}
                        {row.result ? "TRUE (T)" : "FALSE (F)"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
