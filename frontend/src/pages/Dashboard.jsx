import React from 'react';
import { ArrowRight, Code, Terminal, Zap, ArrowDown, Layers } from 'lucide-react';
import { ROLES } from '../utils/auth';

export function Dashboard({ onNavigate, currentUser }) {
  const role = currentUser?.role;

  const workflowSteps = [
    { name: 'Emergency Rule', desc: 'Formal condition-action input specification' },
    { name: 'Lexical Analysis', desc: 'Deterministic tokenization & lexeme categorization' },
    { name: 'Syntax Analysis', desc: 'CFG grammar verification & AST node extraction' },
    { name: 'Semantic Analysis', desc: 'Symbol table verification & type compatibility' },
    { name: 'Intermediate Code', desc: 'Linear Three-Address Code (3AC) generation' },
    { name: 'Code Optimization', desc: 'Constant folding, propagation & dead code pruning' },
    { name: 'Emergency Route Generation', desc: 'Dijkstra graph algorithm avoiding blockades' },
    { name: 'Safe Passenger Route', desc: 'Optimal detour path & network distance calculation' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Hero / Project Overview Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="max-w-4xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            CapStone Engineering System Prototype
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
            Intelligent Compiler Framework for Rule Translation, Code Optimization, and Emergency Passenger Routing in Metro Networks
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            &laquo;A compiler-based system that translates emergency rules, checks their correctness, generates intermediate code, optimizes the code, and produces safe metro passenger routes during emergency situations.&raquo;
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Authenticated Session:</span>
            <span className="px-2.5 py-0.5 bg-slate-100 rounded-md text-slate-700 font-medium">
              {currentUser?.username || 'Operator'}
            </span>
            <span>&bull;</span>
            <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-md font-semibold">
              {role || 'Role'}
            </span>
          </div>
        </div>
      </div>

      {/* 3 Core Module Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Core Engineering Modules</h2>
          <span className="text-xs text-slate-500">Click to launch any module</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Module 1 Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs hover:border-purple-300 hover:shadow-sm transition">
            <div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-4 border border-purple-100">
                <Code className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider block mb-1">
                Module 1
              </span>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Emergency Rule Lexical and Syntax Analysis
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Scans raw emergency statements into classified tokens (keywords, identifiers, operators) and validates grammar adherence against formal production rules.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <button
                id="open-module-1-btn"
                onClick={() => onNavigate('compiler', { section: 'lexical' })}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-slate-900 hover:bg-purple-700 text-white text-xs font-bold transition shadow-xs"
              >
                <span>Open Module 1</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Module 2 Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs hover:border-blue-300 hover:shadow-sm transition">
            <div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4 border border-blue-100">
                <Terminal className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block mb-1">
                Module 2
              </span>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Semantic Analysis and Intermediate Code Generation
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Validates domain identifiers against symbol tables, verifies operand type safety, and translates validated rules into linear Three-Address Code (3AC) quadruples.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <button
                id="open-module-2-btn"
                onClick={() => onNavigate('compiler', { section: 'semantic' })}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-slate-900 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs"
              >
                <span>Open Module 2</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Module 3 Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs hover:border-emerald-300 hover:shadow-sm transition">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 border border-emerald-100">
                <Zap className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                Module 3
              </span>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Code Optimization and Passenger Route Generation
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Applies constant folding, propagation, and dead code pruning to intermediate representations, feeding synthesized actions into real-time Dijkstra metro passenger routing.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <button
                id="open-module-3-btn"
                onClick={() => onNavigate('emergency-route')}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs"
              >
                <span>Open Module 3</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Workflow Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="mb-6">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
            <Layers className="w-5 h-5 text-blue-600" />
            <span>End-to-End Compiler to Routing Pipeline Architecture</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Execution flow progressing from lexical syntax parsing down to real-time graph routing.
          </p>
        </div>

        {/* Workflow Diagram */}
        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {workflowSteps.map((step, idx) => (
              <div
                key={idx}
                className="relative bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:bg-blue-50/50 hover:border-blue-200 transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-400">
                      Step {idx + 1}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">{step.name}</h4>
                  <p className="text-[11px] text-slate-500 leading-snug">{step.desc}</p>
                </div>

                {idx < workflowSteps.length - 1 && (
                  <div className="mt-3 pt-2 text-slate-400 flex justify-end">
                    <ArrowRight className="w-4 h-4 hidden lg:block" />
                    <ArrowDown className="w-4 h-4 lg:hidden" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
