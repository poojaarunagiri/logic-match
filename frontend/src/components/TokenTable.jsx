import React from 'react';
import { Binary, ListFilter } from 'lucide-react';

export function TokenTable({ tokens = [], errors = [] }) {
  const getTypeBadge = (type) => {
    switch (type) {
      case 'KEYWORD':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'IDENTIFIER':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'COMPARISON':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'ASSIGNMENT':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'BOOLEAN':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'NUMBER':
        return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'UNKNOWN':
      default:
        return 'bg-red-100 text-red-800 border-red-200 font-bold';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Binary className="w-4 h-4 text-purple-600" />
          <h3 className="text-base font-bold text-slate-900">
            Module 1 — Lexical Analysis
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-md">
            {tokens.length} Tokens Generated
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {errors && errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
            <strong>Lexical Warning:</strong> Unrecognized characters detected during token scanning.
          </div>
        )}

        {tokens.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            <ListFilter className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p>No tokens generated yet.</p>
            <p className="text-xs mt-1 text-slate-400">Click &ldquo;Analyze&rdquo; to execute the lexical tokenizer.</p>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-96 border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200 uppercase text-[11px] tracking-wider sticky top-0">
                <tr>
                  <th className="py-2.5 px-4 w-16 text-center">Line</th>
                  <th className="py-2.5 px-4">Token</th>
                  <th className="py-2.5 px-4">Lexeme</th>
                  <th className="py-2.5 px-4">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {tokens.map((tok, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-4 text-center text-slate-500 font-sans text-xs">
                      {tok.line}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {tok.token}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {tok.lexeme}
                    </td>
                    <td className="py-2.5 px-4 font-sans">
                      <span className={`inline-block px-2.5 py-0.5 rounded text-xs border font-medium ${getTypeBadge(tok.type)}`}>
                        {tok.type}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
