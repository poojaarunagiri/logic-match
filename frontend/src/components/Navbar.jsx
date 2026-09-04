import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Sparkles, User, LogOut, ChevronDown, CheckCircle, Brain, Shield, UserCheck } from "lucide-react";

export function Navbar({ currentPage, setCurrentPage }) {
  const { user, isAuthenticated, logout, switchDemoUser, role } = useAuth();
  const [demoOpen, setDemoOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  const demoAccounts = [
    { name: "Dr. Alan Turing", email: "recruiter@logicmatch.edu", role: "recruiter", badge: "Recruiter", desc: "Full screening access & job creator" },
    { name: "Pooja (Full Stack)", email: "pooja@logicmatch.edu", role: "candidate", badge: "96% Eligible", desc: "All required & preferred skills matched" },
    { name: "Arun (Frontend)", email: "arun@logicmatch.edu", role: "candidate", badge: "89% Eligible", desc: "Frontend developer profile" },
    { name: "Priya (Data Science)", email: "priya@logicmatch.edu", role: "candidate", badge: "78% Partial", desc: "M.Tech with Python & SQL" },
    { name: "Ravi (Missing NodeJS)", email: "ravi@logicmatch.edu", role: "candidate", badge: "52% Missing Req", desc: "Tests negative rejection explanation" },
    { name: "Vikram (Junior)", email: "vikram@logicmatch.edu", role: "candidate", badge: "48% Exp Failure", desc: "Tests experience threshold proof" },
  ];

  const handleDemoSwitch = async (acc) => {
    setSwitching(true);
    try {
      const pwd = acc.role === "recruiter" ? "admin123" : "candidate123";
      await switchDemoUser(acc.email, pwd);
      setDemoOpen(false);
      if (acc.role === "recruiter") {
        setCurrentPage("recruiter-dashboard");
      } else {
        setCurrentPage("candidate-dashboard");
      }
    } catch (e) {
      alert("Error switching demo user: " + e.message);
    } finally {
      setSwitching(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Capstone Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentPage(isAuthenticated ? (role === "recruiter" ? "recruiter-dashboard" : "candidate-dashboard") : "home")}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <span className="font-mono font-bold text-lg">∀∃</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-xl tracking-tight text-slate-900">
                  Logic<span className="text-indigo-600">Match</span>
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Discrete Math Engine
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-500 tracking-wide uppercase hidden sm:block">
                Predicate Logic Screening System
              </p>
            </div>
          </div>

          {/* Quick Nav Links (Public or Global) */}
          <div className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => setCurrentPage("home")}
              className={`text-sm font-medium transition-colors ${currentPage === "home" ? "text-indigo-600 font-semibold" : "text-slate-600 hover:text-slate-900"}`}
            >
              Home
            </button>
            <button
              onClick={() => setCurrentPage("predicate-explorer")}
              className={`text-sm font-medium transition-colors flex items-center space-x-1.5 ${currentPage === "predicate-explorer" ? "text-indigo-600 font-semibold" : "text-slate-600 hover:text-slate-900"}`}
            >
              <Brain className="w-4 h-4 text-purple-600" />
              <span>Logic Explorer</span>
            </button>
          </div>

          {/* Right Actions: 1-Click Demo Switcher + Auth Controls */}
          <div className="flex items-center space-x-3">
            {/* Demo Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setDemoOpen(!demoOpen)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-purple-50 to-indigo-50 text-indigo-700 border border-indigo-200/80 hover:bg-indigo-100/60 transition shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-600 animate-spin-slow" />
                <span className="hidden sm:inline">1-Click Test Users</span>
                <span className="sm:hidden">Test Users</span>
                <ChevronDown className="w-3 h-3 text-indigo-500" />
              </button>

              {demoOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-1.5 border-b border-slate-100">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Instant Capstone Test Profiles
                    </p>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                    {demoAccounts.map((acc, i) => (
                      <button
                        key={i}
                        onClick={() => handleDemoSwitch(acc)}
                        disabled={switching}
                        className="w-full text-left px-3 py-2.5 hover:bg-indigo-50/70 transition flex items-start justify-between group"
                      >
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-600">
                              {acc.name}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${acc.role === "recruiter" ? "bg-purple-100 text-purple-700" : "bg-emerald-100 text-emerald-700"}`}>
                              {acc.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 line-clamp-1">{acc.desc}</p>
                        </div>
                        {user?.email === acc.email && (
                          <CheckCircle className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Auth Buttons / User Profile */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-slate-900">{user.name}</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                    {role === "recruiter" ? "Recruiter" : "Candidate"}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage("login")}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setCurrentPage("register")}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-sm"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
