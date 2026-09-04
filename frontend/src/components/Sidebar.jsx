import React from "react";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  PlusCircle,
  Briefcase,
  Users,
  SearchCode,
  Award,
  Binary,
  FileBarChart,
  UserCheck,
  Upload,
  FileText,
  CheckSquare,
  Sparkles
} from "lucide-react";

export function Sidebar({ currentPage, setCurrentPage }) {
  const { role, user } = useAuth();

  const recruiterNav = [
    { id: "recruiter-dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "create-job", label: "Create Job", icon: PlusCircle, badge: "Auto-Predicates" },
    { id: "manage-jobs", label: "Manage Jobs", icon: Briefcase },
    { id: "applicants", label: "Applicants", icon: Users },
    { id: "candidate-analysis", label: "Candidate Analysis", icon: SearchCode, highlight: true },
    { id: "matching-results", label: "Matching Results", icon: Award },
    { id: "predicate-explorer", label: "Logic Explorer", icon: Binary, isMath: true },
    { id: "reports", label: "Analytics & Reports", icon: FileBarChart },
  ];

  const candidateNav = [
    { id: "candidate-dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "candidate-profile", label: "Candidate Profile", icon: UserCheck },
    { id: "resume-upload", label: "Resume Upload", icon: Upload, badge: "PDF Parser" },
    { id: "available-jobs", label: "Available Jobs", icon: Briefcase },
    { id: "my-applications", label: "My Applications", icon: CheckSquare },
    { id: "my-match-results", label: "My Match Results", icon: SearchCode, highlight: true },
    { id: "predicate-explorer", label: "Logic Explorer", icon: Binary, isMath: true },
  ];

  const navItems = role === "recruiter" ? recruiterNav : candidateNav;

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 min-h-[calc(100vh-4rem)] flex flex-col justify-between p-4 border-r border-slate-800">
      <div>
        {/* Role Header Banner */}
        <div className="mb-6 px-3 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Current Role</p>
            <p className="text-xs font-bold text-white capitalize">{role} Portal</p>
          </div>
          <span className={`w-2.5 h-2.5 rounded-full ${role === "recruiter" ? "bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)]" : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"}`} />
        </div>

        {/* Navigation List */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                    : "text-slate-300 hover:bg-slate-800/90 hover:text-white"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? "text-white" : item.isMath ? "text-purple-400" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    {item.badge}
                  </span>
                )}
                {item.highlight && !isActive && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-purple-500/20 text-purple-300">
                    Proof
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Discrete Math Information Footer */}
      <div className="mt-8 pt-4 border-t border-slate-800 px-2">
        <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80">
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Discrete Math Capstone</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
            P ∧ Q ∧ R → S<br/>
            ∀x [Req(x) → Has(x)]
          </p>
        </div>
      </div>
    </aside>
  );
}
