import React from 'react';
import { Zap, CheckCircle2, TrendingDown, Layers } from 'lucide-react';

export function Optimization({ optimizationResult }) {
  if (!optimizationResult || !optimizationResult.beforeCode) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 text-center text-slate-400 text-sm">
        <Zap className="w-8 h-8 mx-auto mb-2 text-slate-300" />
        <p>Code Optimization pending.</p>
        <p className="text-xs text-slate-400 mt-1">Applies Constant Folding, Constant Propagation, and Dead Code Elimination to 3AC.</p>
      </div>
    );
  }

  const {
    beforeCode,
    afterCode,
    instructionsBefore,
    instructionsAfter,
    instructionsRemoved,
    status,
    techniquesApplied = []
  } = optimizationResult;

  const isCompleted = status === 'Completed';

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500" />
          <h3 className="text-base font-bold text-slate-900">
            Module 3 — Code Optimization Engine
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Optimization Status:</span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
            isCompleted
              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
              : 'bg-slate-100 text-slate-700 border-slate-200'
          }`}>
            {status}
          </span>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Optimization Metrics Summary */}
        <div>
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            Optimization Summary
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-center">
              <span className="text-[11px] text-slate-500 font-medium block">Instructions Before</span>
              <span className="text-xl font-bold text-slate-800 mt-0.5 block">{instructionsBefore}</span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-center">
              <span className="text-[11px] text-slate-500 font-medium block">Instructions After</span>
              <span className="text-xl font-bold text-blue-700 mt-0.5 block">{instructionsAfter}</span>
            </div>

            <div className="p-3.5 bg-emerald-50 rounded-lg border border-emerald-200 text-center">
              <span className="text-[11px] text-emerald-700 font-medium block">Instructions Removed</span>
              <span className="text-xl font-bold text-emerald-800 mt-0.5 block flex items-center justify-center gap-1">
                <TrendingDown className="w-4 h-4" />
                {instructionsRemoved}
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-center">
              <span className="text-[11px] text-slate-500 font-medium block">Optimization Status</span>
              <span className={`text-xs font-bold mt-1 block ${isCompleted ? 'text-emerald-700' : 'text-slate-600'}`}>
                {status}
              </span>
            </div>
          </div>
        </div>

        {/* Applied Techniques */}
        {techniquesApplied.length > 0 && (
          <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg text-xs">
            <span className="font-semibold text-blue-900 block mb-1.5 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              Applied Transformation Techniques:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {techniquesApplied.map((tech, i) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 bg-white text-blue-800 border border-blue-300 rounded font-medium text-[11px]"
                >
                  ✓ {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Side-by-Side Before & After Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Before Optimization */}
          <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs">
            <div className="px-3.5 py-2.5 bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Before Optimization</span>
              <span className="text-[11px] font-mono text-slate-500">{instructionsBefore} lines</span>
            </div>
            <pre className="p-4 bg-slate-900 text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed max-h-64">
              {beforeCode}
            </pre>
          </div>

          {/* After Optimization */}
          <div className="border border-blue-200 rounded-lg overflow-hidden bg-white shadow-xs">
            <div className="px-3.5 py-2.5 bg-blue-50 border-b border-blue-200 text-xs font-bold text-blue-900 flex items-center justify-between">
              <span>After Optimization</span>
              <span className="text-[11px] font-mono text-blue-600">{instructionsAfter} lines</span>
            </div>
            <pre className="p-4 bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto leading-relaxed max-h-64">
              {afterCode}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
