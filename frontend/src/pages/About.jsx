import React from 'react';
import { BookOpen, Layers, Shield } from 'lucide-react';

export function About() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2.5 text-blue-600 font-semibold text-xs uppercase tracking-wider mb-2">
          <BookOpen className="w-4 h-4" />
          <span>Academic Project Documentation</span>
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
          Intelligent Compiler Framework for Rule Translation, Code Optimization, and Emergency Passenger Routing in Metro Networks
        </h1>

        <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-lg">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Core Project Purpose
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed font-normal">
            &laquo;The system applies compiler techniques to emergency rule processing and uses the processed emergency conditions to generate safe passenger routes in a metro network.&raquo;
          </p>
        </div>
      </div>

      {/* Modules Breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-600" />
          Core Modules Breakdown
        </h2>

        <div className="space-y-4">
          {/* Module 1 */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider block mb-1">
              Module 1
            </span>
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Emergency Rule Lexical and Syntax Analysis
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Accepts declarative emergency statements and performs dynamic tokenization (lexical analysis) to isolate keywords, identifiers, comparison operators, and literal values. Syntax analysis checks conformity with Context-Free Grammar (CFG) rules (<code className="text-blue-700 font-mono">RULE &rarr; IF CONDITION THEN ACTION</code>) and provides pinpoint error diagnostic messages with suggested corrections.
            </p>
          </div>

          {/* Module 2 */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block mb-1">
              Module 2
            </span>
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Semantic Analysis and Intermediate Code Generation
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Verifies domain variables against a recognized symbol table, checks operator compatibility with operand data types (Boolean, Number, Station), and synthesizes validated AST rules into machine-independent linear Three-Address Code (3AC) quadruples using sequential temporary variables and conditional branch labels.
            </p>
          </div>

          {/* Module 3 */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block mb-1">
              Module 3
            </span>
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Code Optimization and Passenger Route Generation
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Performs genuine program transformations including Constant Folding, Constant Propagation, and Dead Code Elimination on the generated intermediate code. Translates compiled emergency actions into graph constraints, executing Dijkstra shortest-path algorithms over the 8-station metro network to safely bypass compromised transit hubs.
            </p>
          </div>
        </div>
      </div>

      {/* Role-Based Access Control Specification */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-blue-600" />
          Role-Based Access Control (RBAC) Architecture
        </h2>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Compiler Access</th>
                <th className="py-2.5 px-3">Rule Editing</th>
                <th className="py-2.5 px-3">Emergency Routing</th>
                <th className="py-2.5 px-3">Reset Privileges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 px-3 font-bold text-amber-800">Emergency Operator</td>
                <td className="py-2.5 px-3 text-emerald-700">✓ Full</td>
                <td className="py-2.5 px-3 text-emerald-700">✓ Yes</td>
                <td className="py-2.5 px-3 text-emerald-700">✓ Yes</td>
                <td className="py-2.5 px-3 text-emerald-700">✓ Yes</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-blue-800">Safety Manager</td>
                <td className="py-2.5 px-3 text-blue-700">View Only</td>
                <td className="py-2.5 px-3 text-red-600">✗ No</td>
                <td className="py-2.5 px-3 text-emerald-700">✓ Yes</td>
                <td className="py-2.5 px-3 text-red-600">✗ No</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-purple-800">Administrator</td>
                <td className="py-2.5 px-3 text-emerald-700">✓ Full</td>
                <td className="py-2.5 px-3 text-emerald-700">✓ Yes</td>
                <td className="py-2.5 px-3 text-emerald-700">✓ Yes</td>
                <td className="py-2.5 px-3 text-emerald-700">✓ Yes</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
