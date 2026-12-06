import React from 'react';
import { CheckCircle2, AlertOctagon, Table2 } from 'lucide-react';

export function SemanticAnalysis({ semanticResult }) {
  if (!semanticResult) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 text-center text-slate-400 text-sm">
        <Table2 className="w-8 h-8 mx-auto mb-2 text-slate-300" />
        <p>Semantic analysis pending.</p>
        <p className="text-xs text-slate-400 mt-1">Requires successful syntax analysis to build symbol table.</p>
      </div>
    );
  }

  const { isValid, status, table = [], errors = [] } = semanticResult;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Table2 className="w-4 h-4 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">
            Module 2 — Semantic Analysis &amp; Symbol Table
          </h3>
        </div>

        {/* Semantic Status */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Semantic Status:</span>
          {isValid ? (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Valid
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-800 border border-red-300 rounded-full text-xs font-bold">
              <AlertOctagon className="w-3.5 h-3.5 text-red-600" />
              Semantic Error
            </span>
          )}
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Semantic Errors */}
        {errors.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-red-700 uppercase tracking-wider">
              Semantic Verification Errors ({errors.length})
            </h4>
            {errors.map((err, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-xs space-y-1"
              >
                <div className="flex items-center gap-2 text-red-900 font-bold">
                  <AlertOctagon className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Line {err.line}: {err.error}</span>
                </div>
                {err.suggestion && (
                  <p className="text-red-700 pl-6">
                    <strong>Suggestion:</strong> {err.suggestion}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Symbol Table */}
        {table.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Semantic Symbol Table
            </h4>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200 uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-2.5 px-4">Variable</th>
                    <th className="py-2.5 px-4">Type</th>
                    <th className="py-2.5 px-4">Value</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {table.map((row, idx) => {
                    const isRowValid = row.status === 'Valid';
                    return (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="py-2.5 px-4 font-semibold text-slate-900">
                          {row.variable}
                        </td>
                        <td className="py-2.5 px-4 font-sans text-xs">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-medium">
                            {row.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">
                          {row.value}
                        </td>
                        <td className="py-2.5 px-4 font-sans text-xs">
                          {isRowValid ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Valid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 font-semibold">
                              <AlertOctagon className="w-3 h-3 text-red-600" />
                              {row.status}
                            </span>
                          )}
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
    </div>
  );
}
