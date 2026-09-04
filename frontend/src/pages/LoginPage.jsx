import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Lock, Mail, UserCheck, Briefcase, Sparkles, ArrowRight, AlertCircle } from "lucide-react";

export function LoginPage({ setCurrentPage }) {
  const { login, switchDemoUser } = useAuth();
  const [role, setRole] = useState("recruiter");
  const [email, setEmail] = useState("recruiter@logicmatch.edu");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === "recruiter") {
      setEmail("recruiter@logicmatch.edu");
      setPassword("admin123");
    } else {
      setEmail("pooja@logicmatch.edu");
      setPassword("candidate123");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === "recruiter") {
        setCurrentPage("recruiter-dashboard");
      } else {
        setCurrentPage("candidate-dashboard");
      }
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoEmail, demoPwd, targetRole) => {
    setError("");
    setLoading(true);
    try {
      const user = await switchDemoUser(demoEmail, demoPwd);
      if (user.role === "recruiter") {
        setCurrentPage("recruiter-dashboard");
      } else {
        setCurrentPage("candidate-dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-200">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Sign In to LogicMatch</h2>
          <p className="text-xs text-slate-500">
            Predicate Logic Decision Engine Portal
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => handleRoleChange("recruiter")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              role === "recruiter"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Recruiter Portal</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleChange("candidate")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              role === "candidate"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Candidate Portal</span>
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@logicmatch.edu"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition shadow-md shadow-indigo-600/30 flex items-center justify-center space-x-1.5"
          >
            <span>{loading ? "Authenticating..." : "Sign In"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* 1-Click Quick Demo Switcher Strip */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase text-center">
            Quick 1-Click Demo Login
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickDemo("recruiter@logicmatch.edu", "admin123", "recruiter")}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition truncate text-left"
            >
              👑 Dr. Alan Turing (Recruiter)
            </button>
            <button
              onClick={() => handleQuickDemo("pooja@logicmatch.edu", "candidate123", "candidate")}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition truncate text-left"
            >
              👩‍💻 Pooja (96% Match)
            </button>
            <button
              onClick={() => handleQuickDemo("ravi@logicmatch.edu", "candidate123", "candidate")}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition truncate text-left"
            >
              👨‍💻 Ravi (Missing NodeJS)
            </button>
            <button
              onClick={() => handleQuickDemo("priya@logicmatch.edu", "candidate123", "candidate")}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition truncate text-left"
            >
              📊 Priya (Data Analyst)
            </button>
          </div>
        </div>

        {/* Register Prompt */}
        <div className="text-center pt-2">
          <p className="text-xs text-slate-500">
            Don't have an account?{" "}
            <button
              onClick={() => setCurrentPage("register")}
              className="font-bold text-indigo-600 hover:underline"
            >
              Create Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
