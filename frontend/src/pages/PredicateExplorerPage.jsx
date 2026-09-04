import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { VennDiagram } from "../components/VennDiagram";
import { RelationGraph } from "../components/RelationGraph";
import { TruthTableViewer } from "../components/TruthTableViewer";
import {
  Binary,
  Layers,
  Network,
  Sigma,
  Table,
  Brain,
  CheckCircle2,
  XCircle,
  Sparkles,
  Info,
  HelpCircle
} from "lucide-react";

export function PredicateExplorerPage() {
  const [activeTab, setActiveTab] = useState("predicates"); // "predicates" | "sets" | "relations" | "quantifiers" | "truth-table"
  const [predicates, setPredicates] = useState([]);
  const [setTheoryData, setSetTheoryData] = useState(null);
  const [quantifiers, setQuantifiers] = useState([]);
  const [universeSize, setUniverseSize] = useState(0);
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAllMath() {
      setLoading(true);
      try {
        const [predsRes, setsRes, quantsRes, graphRes] = await Promise.all([
          api.getPredicates(),
          api.getSetTheory(),
          api.getQuantifiers(),
          api.getRelationsGraph(),
        ]);
        setPredicates(predsRes.predicates || []);
        setSetTheoryData(setsRes);
        setQuantifiers(quantsRes.quantifiers || []);
        setUniverseSize(quantsRes.universe_size || 0);
        setGraphData(graphRes);
      } catch (err) {
        console.error("Error loading math explorer data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAllMath();
  }, []);

  const mathTabs = [
    { id: "predicates", label: "1. Predicates & Operators", icon: Binary, symbol: "P ∧ Q" },
    { id: "sets", label: "2. Set Theory & Venn", icon: Layers, symbol: "R ∩ C" },
    { id: "relations", label: "3. Binary Relations", icon: Network, symbol: "R ⊆ C × S" },
    { id: "quantifiers", label: "4. Quantifiers (∀, ∃)", icon: Sigma, symbol: "∀x, ∃x" },
    { id: "truth-table", label: "5. Truth Table Generator", icon: Table, symbol: "2ⁿ Rows" },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white rounded-3xl p-8 shadow-xl border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                Core Discrete Mathematics Lab
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Predicate Logic & Discrete Math Explorer
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Explore how Predicate Calculus, First-Order Quantifiers, Set Theory, and Binary Relations govern the automated candidate screening engine with absolute mathematical explainability.
            </p>
          </div>

          <div className="flex items-center space-x-3 self-start md:self-auto font-mono text-xs">
            <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10 text-center">
              <p className="text-cyan-300 font-bold text-lg">{predicates.length}</p>
              <p className="text-[10px] text-slate-300">Active Facts</p>
            </div>
            <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10 text-center">
              <p className="text-purple-300 font-bold text-lg">{universeSize}</p>
              <p className="text-[10px] text-slate-300">|U| Universe</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {mathTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isActive ? "bg-indigo-700 text-indigo-200" : "bg-slate-100 text-slate-500"}`}>
                {tab.symbol}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
          <Brain className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-2" />
          <p className="text-xs font-mono text-slate-500">Compiling Discrete Mathematics Structure...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* TAB 1: PREDICATES & LOGICAL OPERATORS */}
          {activeTab === "predicates" && (
            <div className="space-y-6">
              {/* Theory Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                  <span className="text-xs font-mono font-bold text-indigo-600">AND (Conjunction: ∧)</span>
                  <p className="text-xs font-bold text-slate-900">P ∧ Q</p>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Evaluates to TRUE only if both condition P and condition Q are satisfied simultaneously.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                  <span className="text-xs font-mono font-bold text-purple-600">OR (Disjunction: ∨)</span>
                  <p className="text-xs font-bold text-slate-900">P ∨ Q</p>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Evaluates to TRUE if at least one candidate qualification is satisfied.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                  <span className="text-xs font-mono font-bold text-rose-600">NOT (Negation: ¬)</span>
                  <p className="text-xs font-bold text-slate-900">¬P</p>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Inverts truth value. Used to identify missing skills and explain rejection root causes.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                  <span className="text-xs font-mono font-bold text-cyan-600">IMPLICATION (→)</span>
                  <p className="text-xs font-bold text-slate-900">P → Q</p>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    If premise P is satisfied, conclusion Q follows via the Rule of Modus Ponens (P, P→Q ⊢ Q).
                  </p>
                </div>
              </div>

              {/* Active Predicate Facts in Database */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                      Compiled Predicates in Knowledge Base
                    </h3>
                    <p className="text-xs text-slate-500">
                      All first-order facts generated from candidate resumes and recruiter job requirements.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-500">Total Facts: {predicates.length}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1">
                  {predicates.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-mono flex items-center justify-between"
                    >
                      <div>
                        <span className="text-indigo-700 font-bold">{p.predicate_type}</span>
                        <span className="text-slate-600">({p.argument1}, {p.argument2})</span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        T
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SET THEORY MODULE */}
          {activeTab === "sets" && (
            <VennDiagram setTheoryData={setTheoryData} />
          )}

          {/* TAB 3: RELATIONS MODULE */}
          {activeTab === "relations" && (
            <RelationGraph graphData={graphData} />
          )}

          {/* TAB 4: QUANTIFIERS MODULE (∀x, ∃x) */}
          {activeTab === "quantifiers" && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 leading-relaxed">
                <p className="font-bold mb-1">First-Order Logic Quantifiers over Candidate Universe U (|U| = {universeSize})</p>
                <p>
                  <strong>Universal Quantifier (∀x)</strong> asserts that a logical predicate holds for <em>every single candidate</em> in the universe.
                  <strong> Existential Quantifier (∃x)</strong> asserts that there is <em>at least one candidate</em> satisfying the condition.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quantifiers.map((q) => (
                  <div
                    key={q.id}
                    className={`p-6 rounded-2xl border bg-white shadow-sm space-y-4 ${
                      q.truth_value ? "border-emerald-200" : "border-rose-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-mono">
                        {q.type}
                      </span>
                      <span
                        className={`inline-flex items-center text-xs font-bold font-mono px-2.5 py-1 rounded-full ${
                          q.truth_value ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {q.truth_value ? <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" /> : <XCircle className="w-3.5 h-3.5 mr-1 text-rose-600" />}
                        {q.truth_value ? "TRUE" : "FALSE"}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900 text-cyan-300 font-mono text-xs">
                      {q.formula}
                    </div>

                    <p className="text-xs text-slate-700 font-medium">{q.meaning}</p>
                    <p className="text-[11px] text-slate-500 leading-snug">{q.explanation}</p>

                    {q.witnesses?.length > 0 && (
                      <div className="space-y-1 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase">Witness Set {'{'}x | P(x){'}'}</span>
                        <div className="flex flex-wrap gap-1">
                          {q.witnesses.map((w, i) => (
                            <span key={i} className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {w}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {q.counterexamples?.length > 0 && (
                      <div className="space-y-1 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-rose-700 uppercase">Counterexamples (Falsifiers)</span>
                        <div className="flex flex-wrap gap-1">
                          {q.counterexamples.map((c, i) => (
                            <span key={i} className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-800 border border-rose-200">
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: TRUTH TABLE MODULE */}
          {activeTab === "truth-table" && (
            <TruthTableViewer />
          )}
        </div>
      )}
    </div>
  );
}
