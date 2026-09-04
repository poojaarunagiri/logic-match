import React, { useState } from "react";
import { Network, Filter, ArrowUpRight, CheckCircle2 } from "lucide-react";

export function RelationGraph({ graphData }) {
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [filterType, setFilterType] = useState("all");

  if (!graphData) return null;

  const { nodes = [], edges = [], formal_properties = {} } = graphData;

  const filteredNodes = nodes.filter((n) => {
    if (filterType === "all") return true;
    return n.type === filterType;
  });

  const filteredEdges = edges.filter((e) => {
    if (selectedEntity) {
      return e.source === selectedEntity.id || e.target === selectedEntity.id;
    }
    return true;
  });

  const candidates = nodes.filter((n) => n.type === "candidate");
  const jobs = nodes.filter((n) => n.type === "job");
  const skills = nodes.filter((n) => n.type === "skill");

  return (
    <div className="space-y-6">
      {/* 1. Discrete Relations Formal Header */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white border border-slate-800 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Network className="w-4 h-4 text-indigo-400" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-300 font-bold">
                Discrete Mathematics Relation Theory
              </span>
            </div>
            <h3 className="text-lg font-extrabold">Binary Relations & Graph Representation</h3>
            <p className="text-xs text-slate-300">
              R₁ ⊆ Candidate × Skill (hasSkill) &nbsp;|&nbsp; R₂ ⊆ Job × Skill (requiresSkill) &nbsp;|&nbsp; R₃ ⊆ Candidate × Job (appliesFor)
            </p>
          </div>

          <div className="flex items-center space-x-4 text-xs font-mono">
            <div className="bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
              <span className="text-slate-400">|V| Nodes: </span>
              <span className="text-emerald-400 font-bold">{nodes.length}</span>
            </div>
            <div className="bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
              <span className="text-slate-400">|E| Edges: </span>
              <span className="text-indigo-400 font-bold">{edges.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Controls & Entity Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-700 uppercase">Filter Entities:</span>
          {["all", "candidate", "job", "skill"].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition ${
                filterType === t ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t} ({t === "all" ? nodes.length : nodes.filter((n) => n.type === t).length})
            </button>
          ))}
        </div>

        {selectedEntity && (
          <button
            onClick={() => setSelectedEntity(null)}
            className="text-xs text-indigo-600 font-semibold hover:underline"
          >
            Clear Selected Entity ({selectedEntity.label})
          </button>
        )}
      </div>

      {/* 3. Multi-Column Relational Network Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-slate-50/70 p-6 rounded-2xl border border-slate-200">
        {/* Column 1: Candidates (Domain) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-indigo-200 pb-2">
            <span className="text-xs font-bold text-indigo-900 uppercase">Candidates (Domain C)</span>
            <span className="text-[11px] font-mono text-indigo-600 font-bold">|C| = {candidates.length}</span>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {candidates.map((cand) => {
              const isSelected = selectedEntity?.id === cand.id;
              return (
                <div
                  key={cand.id}
                  onClick={() => setSelectedEntity(isSelected ? null : cand)}
                  className={`p-3 rounded-xl border cursor-pointer transition ${
                    isSelected
                      ? "bg-indigo-600 text-white border-indigo-700 shadow-md"
                      : "bg-white hover:border-indigo-300 text-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{cand.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${isSelected ? "bg-indigo-700 text-indigo-100" : "bg-indigo-50 text-indigo-700"}`}>
                      {cand.degree}
                    </span>
                  </div>
                  <p className={`text-[11px] mt-1 ${isSelected ? "text-indigo-100" : "text-slate-500"}`}>
                    Experience: {cand.exp} yrs
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 2: Relations & Skills (Codomain S) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-cyan-200 pb-2">
            <span className="text-xs font-bold text-cyan-900 uppercase">Skills (Codomain S)</span>
            <span className="text-[11px] font-mono text-cyan-600 font-bold">|S| = {skills.length}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-96 overflow-y-auto p-2 bg-white rounded-xl border border-slate-200">
            {skills.map((skill) => {
              const isSelected = selectedEntity?.id === skill.id;
              return (
                <button
                  key={skill.id}
                  onClick={() => setSelectedEntity(isSelected ? null : skill)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    isSelected
                      ? "bg-cyan-600 text-white shadow-sm"
                      : "bg-cyan-50 text-cyan-800 border border-cyan-200 hover:bg-cyan-100"
                  }`}
                >
                  {skill.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 3: Jobs & Applications (Target J) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-purple-200 pb-2">
            <span className="text-xs font-bold text-purple-900 uppercase">Jobs (Target J)</span>
            <span className="text-[11px] font-mono text-purple-600 font-bold">|J| = {jobs.length}</span>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {jobs.map((job) => {
              const isSelected = selectedEntity?.id === job.id;
              return (
                <div
                  key={job.id}
                  onClick={() => setSelectedEntity(isSelected ? null : job)}
                  className={`p-3 rounded-xl border cursor-pointer transition ${
                    isSelected
                      ? "bg-purple-600 text-white border-purple-700 shadow-md"
                      : "bg-white hover:border-purple-300 text-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{job.label}</span>
                  </div>
                  <p className={`text-[11px] mt-1 ${isSelected ? "text-purple-100" : "text-slate-500"}`}>
                    Company: {job.company}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Active Relations Edge List for Selected Entity */}
      {selectedEntity && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center space-x-2">
            <ArrowUpRight className="w-4 h-4 text-indigo-600" />
            <h4 className="text-xs font-bold uppercase text-slate-700">
              Active Relations for: <span className="text-indigo-600 font-mono">{selectedEntity.label}</span> ({selectedEntity.type})
            </h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {filteredEdges.map((e, idx) => (
              <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono flex items-center justify-between">
                <span className="font-semibold text-slate-700">{e.source.replace(/^(cand_|job_|skill_)/, '')}</span>
                <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                  {e.relation}
                </span>
                <span className="text-slate-600">{e.target.replace(/^(cand_|job_|skill_)/, '')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
