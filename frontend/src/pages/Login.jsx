import React, { useState } from 'react';
import { Train, LogIn, RotateCcw, AlertCircle, Shield, CheckCircle2 } from 'lucide-react';
import { ROLES, DEMO_CREDENTIALS, loginUser } from '../utils/auth';

export function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('operator');
  const [password, setPassword] = useState('operator123');
  const [role, setRole] = useState(ROLES.OPERATOR);
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e?.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please provide both username and password.');
      return;
    }

    const result = loginUser(username, password, role);
    if (result.success) {
      onLoginSuccess(result.user);
    } else {
      setError(result.error || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleClear = () => {
    setUsername('');
    setPassword('');
    setRole(ROLES.OPERATOR);
    setError('');
  };

  const handleSelectDemo = (demo) => {
    setUsername(demo.username);
    setPassword(demo.password);
    setRole(demo.role);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md">
          <Train className="w-8 h-8" />
        </div>
        <h1 className="mt-4 text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Intelligent Compiler Framework
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-600 font-medium">
          Rule Translation, Code Optimization, &amp; Metro Routing
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl shadow-sm border border-slate-200">
          <div className="mb-6">
            <h2 className="text-base font-bold text-slate-900">
              Role-Based Access Authentication
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select your authorization role and supply valid credentials.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Role Field */}
            <div>
              <label htmlFor="login-role" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Authorization Role
              </label>
              <select
                id="login-role"
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-slate-800"
              >
                <option value={ROLES.OPERATOR}>{ROLES.OPERATOR}</option>
                <option value={ROLES.SAFETY_MANAGER}>{ROLES.SAFETY_MANAGER}</option>
                <option value={ROLES.ADMINISTRATOR}>{ROLES.ADMINISTRATOR}</option>
              </select>
            </div>

            {/* Username Field */}
            <div>
              <label htmlFor="login-username" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Username
              </label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="login-password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center gap-3">
              <button
                id="login-clear-btn"
                type="button"
                onClick={handleClear}
                className="w-1/3 flex items-center justify-center gap-1.5 py-2.5 px-4 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-xs"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Clear</span>
              </button>

              <button
                id="login-submit-btn"
                type="submit"
                className="w-2/3 flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            </div>
          </form>

          {/* Quick Demo Credentials Assistant */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-blue-600" />
                Demo Credentials (Click to Autofill)
              </span>
            </div>

            <div className="space-y-2">
              {DEMO_CREDENTIALS.map((demo) => {
                const isCurrent = role === demo.role && username === demo.username;
                return (
                  <button
                    key={demo.role}
                    type="button"
                    onClick={() => handleSelectDemo(demo)}
                    className={`w-full text-left p-2.5 rounded-lg border transition text-xs flex items-center justify-between ${
                      isCurrent
                        ? 'bg-blue-50 border-blue-300 text-blue-900'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold flex items-center gap-1.5">
                        <span>{demo.role}</span>
                        {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        User: <span className="font-bold text-slate-700">{demo.username}</span> | Pass: <span className="font-bold text-slate-700">{demo.password}</span>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-blue-600 bg-white border border-blue-200 px-2 py-0.5 rounded">
                      Autofill
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
