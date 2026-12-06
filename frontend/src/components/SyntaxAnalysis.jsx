import React from 'react';
import { CheckCircle2, AlertTriangle, Code, ArrowRight } from 'lucide-react';

export function SyntaxAnalysis({ syntaxResult }) {
  if (!syntaxResult) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 text-center text-slate-400 text-sm">
        <Code className="w-8 h-8 mx-auto mb-2 text-slate-300" />
        <p>Syntax analysis pending.</p>
        <p className="text-xs text-slate-400 mt-1">Enter emergency rules and click &ldquo;Analyze&rdquo; to validate against formal grammar.</p>
      </div>
    );
  }

  const { isValid, status, rules = [], errors = [] } = syntaxResult;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-900">
            Module 1 — Syntax Analysis
          </h3>
        </div>

        {/* Syntax Status */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Syntax Status:</span>
          {isValid ? (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Valid Syntax
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-800 border border-red-300 rounded-full text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
              Syntax Error
            </span>
          )}
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Grammar Reference Card */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700">
          <p className="font-sans font-semibold text-slate-500 text-[11px] uppercase tracking-wider mb-1.5">
            Formal Grammar Production Rules:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
            <div><span className="text-blue-700 font-bold">RULE</span> &rarr; IF CONDITION THEN ACTION</div>
            <div><span className="text-blue-700 font-bold">OPERATOR</span> &rarr; == | != | &gt; | &lt; | &gt;= | &lt;=</div>
            <div><span className="text-blue-700 font-bold">CONDITION</span> &rarr; IDENTIFIER OPERATOR VALUE</div>
            <div><span className="text-blue-700 font-bold">ASSIGNMENT</span> &rarr; =</div>
            <div><span className="text-blue-700 font-bold">ACTION</span> &rarr; IDENTIFIER ASSIGNMENT VALUE</div>
            <div><span className="text-blue-700 font-bold">VALUE</span> &rarr; IDENTIFIER | NUMBER | BOOLEAN</div>
          </div>
        </div>

        {/* Errors list */}
        {errors.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-red-700 uppercase tracking-wider">
              Syntax Parsing Violations ({errors.length})
            </h4>
            {errors.map((err, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-xs space-y-1"
              >
                <div className="flex items-center gap-2 text-red-900 font-bold">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Line {err.line}: {err.error}</span>
                </div>
                {err.suggestion && (
                  <p className="text-red-700 pl-6">
                    <strong>Suggested correction:</strong> {err.suggestion}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Valid Rules parsed */}
        {rules.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Parsed Abstract Syntax Tree (AST) Nodes ({rules.length})
            </h4>
            <div className="space-y-2">
              {rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-sans px-2 py-0.5 bg-slate-200 text-slate-700 font-semibold rounded text-[11px]">
                      Line {rule.line}
                    </span>
                    <span className="text-slate-800 font-semibold">{rule.raw}</span>
                  </div>

                  <div className="flex items-center gap-2 font-sans text-[11px]">
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded border border-blue-200">
                      Cond: {rule.condition.variable} {rule.condition.operator} {rule.condition.value}
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded border border-emerald-200">
                      Act: {rule.action.variable} = {rule.action.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
