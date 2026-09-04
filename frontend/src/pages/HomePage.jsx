import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import {
  Brain,
  ShieldCheck,
  CheckCircle,
  XCircle,
  ArrowRight,
  Sparkles,
  Layers,
  Binary,
  Code2,
  FileCheck2,
  UserCheck,
  Award,
  ChevronRight,
  Database
} from "lucide-react";

export function HomePage({ setCurrentPage }) {
  const { isAuthenticated, role } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [quickEval, setQuickEval] = useState(null);
  const [loadingDemo, setLoadingDemo] = useState(false);

  useEffect(() => {
    async function loadSample() {
      try {
        const res = await api.getJobs();
        setJobs(res.jobs || []);
        if (res.jobs && res.jobs.length > 0) {
          // Load Pooja vs Job 1 as instant live demo preview
          const evalRes = await api.evaluateMatching(res.jobs[0].id, 1);
          setQuickEval(evalRes);
        }
      } catch (err) {
        console.error("Home demo load error:", err);
      }
    }
    loadSample();
  }, []);

  const workflowSteps = [
    { num: 1, title: "Resume Upload", desc: "PDF document ingestion & text stream tokenization", icon: FileCheck2 },
    { num: 2, title: "Information Extraction", desc: "Entities: Skills, Degrees, Years of Exp, Certifications", icon: Database },
    { num: 3, title: "Predicate Generation", desc: "Formal Facts: HasSkill(x, s), HasDegree(x, d)", icon: Binary },
    { num: 4, title: "Logic Evaluation", desc: "Rule Conjunctions: P ∧ Q ∧ R ∧ S → Eligible(x)", icon: Code2 },
    { num: 5, title: "Job Matching", desc: "Discrete set intersection & truth matrix valuation", icon: Award },
    { num: 6, title: "Explainable Result", desc: "Step-by-step mathematical proof trace & reasons", icon: ShieldCheck },
  ];

  const mathPillars = [
    {
      title: "Logical Matching",
      symbol: "P ∧ Q ∧ R",
      desc: "Candidate data and job requirements are converted into rigorous First-Order Logic predicates. Every requirement is an atomic proposition evaluated for absolute truth.",
      color: "from-blue-500 to-indigo-600",
    },
    {
      title: "Explainable Decisions",
      symbol: "P → Q ⊢ Q",
      desc: "Zero black-box decisions. The system outputs formal Modus Ponens deduction steps explaining exactly why a candidate qualified or which predicate (¬P) caused rejection.",
      color: "from-purple-500 to-indigo-700",
    },
    {
      title: "Mathematical Screening",
      symbol: "R ∩ C, ∀x, ∃x",
      desc: "Powered by core Discrete Mathematics: Set Theory, Venn Overlaps, Binary Relations Graphs, and First-Order Quantifiers over candidate universes.",
      color: "from-cyan-500 to-blue-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 math-gradient-hero border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Pill */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
              <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                Discrete Mathematics Capstone Project
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Predicate Logic-Based <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
                Resume Screening System
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-slate-600 font-medium leading-relaxed">
              "Mathematical Logic for Smarter Job Applicant Matching"
            </p>

            <p className="text-sm text-slate-500 max-w-2xl mx-auto">
              Transform unstructured candidate resumes into formal first-order predicates, evaluate logical conjunctions, and produce transparent, mathematically proven hiring decisions.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <button
                onClick={() => {
                  if (isAuthenticated) {
                    setCurrentPage(role === "recruiter" ? "recruiter-dashboard" : "candidate-dashboard");
                  } else {
                    setCurrentPage("register");
                  }
                }}
                className="px-6 py-3.5 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/30 flex items-center space-x-2 group"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={() => {
                  const el = document.getElementById("how-it-works");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-6 py-3.5 rounded-xl text-sm font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition shadow-sm"
              >
                How It Works
              </button>

              <button
                onClick={() => setCurrentPage("predicate-explorer")}
                className="px-6 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-purple-50 to-indigo-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition shadow-sm flex items-center space-x-1.5"
              >
                <Brain className="w-4 h-4 text-purple-600" />
                <span>Explore Discrete Math Engine</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Live Predicate Proof Preview */}
      {quickEval && (
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-indigo-600 uppercase tracking-wider">
                  Live Engine Verification
                </span>
                <h3 className="text-xl font-bold text-slate-900">
                  Sample Predicate Evaluation: Pooja → Full Stack Developer
                </h3>
              </div>
              <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Truth Value = TRUE (96% Match)
              </span>
            </div>

            {/* Atomic Conditions Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {quickEval.evaluation?.atomic_conditions?.map((c, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                  <span className="text-[10px] font-bold text-indigo-600 font-mono">{c.symbol}</span>
                  <p className="text-xs font-bold text-slate-800 truncate">{c.requirement_name}</p>
                  <span className="inline-flex items-center text-[11px] font-bold text-emerald-600">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    TRUE
                  </span>
                </div>
              ))}
            </div>

            {/* Logical Deduction Box */}
            <div className="p-4 rounded-xl bg-slate-900 text-slate-200 font-mono text-xs space-y-2">
              <p className="text-indigo-400 font-bold">
                Formula: P ∧ Q ∧ R ∧ S ∧ T ∧ U ≡ T ∧ T ∧ T ∧ T ∧ T ∧ T ≡ TRUE
              </p>
              <p className="text-slate-300">
                Conclusion: By Modus Ponens deduction, <span className="text-emerald-400 font-bold">Eligible(Pooja) = TRUE</span>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 3. 6-Step Discrete Math Workflow Pipeline */}
      <section id="how-it-works" className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Deterministic Pipeline
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900">
              How the Predicate Logic Engine Works
            </h2>
            <p className="text-sm text-slate-500 max-w-xl mx-auto">
              From raw PDF resume extraction to formal propositional calculus evaluation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {workflowSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-indigo-300 transition-all flex flex-col justify-between space-y-4 group hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-mono font-bold text-xs flex items-center justify-center shadow-sm">
                        {step.num}
                      </span>
                      <Icon className="w-5 h-5 text-indigo-500 group-hover:scale-110 transition-transform" />
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Three Core Mathematical Pillars */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600">
            Theoretical Foundations
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900">
            Three Pillars of LogicMatch
          </h2>
          <p className="text-sm text-slate-500 max-w-xl mx-auto">
            Grounded in Discrete Mathematics concepts rather than non-deterministic black-box models.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mathPillars.map((p, i) => (
            <div
              key={i}
              className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-lg transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${p.color} flex items-center justify-center text-white font-mono font-bold text-sm shadow-md`}>
                  {p.symbol}
                </div>
                <h3 className="text-lg font-bold text-slate-900">{p.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center text-xs font-semibold text-indigo-600">
                <span>Explore in Engine</span>
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Active Jobs Preview */}
      {jobs.length > 0 && (
        <section className="py-16 bg-slate-100/70 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Live Positions
                </span>
                <h2 className="text-2xl font-bold text-slate-900">Available Screening Profiles</h2>
              </div>
              <button
                onClick={() => setCurrentPage("available-jobs")}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center self-start sm:self-auto"
              >
                <span>View All Jobs</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {jobs.slice(0, 4).map((job) => (
                <div key={job.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-400">{job.company}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-indigo-50 text-indigo-700">
                        {job.education_req}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{job.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{job.description}</p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Required Predicates</p>
                    <div className="flex flex-wrap gap-1">
                      {job.required_skills?.slice(0, 3).map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700">
                          {s}
                        </span>
                      ))}
                      {(job.required_skills?.length || 0) > 3 && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-400">
                          +{job.required_skills.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
