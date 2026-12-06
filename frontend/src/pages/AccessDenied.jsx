import React from 'react';
import { ShieldX, ArrowLeft } from 'lucide-react';

export function AccessDenied({ onBackToDashboard, currentUser, attemptedPage }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
          <ShieldX className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Access Denied
        </h1>

        <div className="p-3 bg-red-50/70 border border-red-200 rounded-lg text-xs text-red-800 text-left space-y-1">
          <p>
            <strong>Authorization Failure:</strong> Your role (
            <span className="font-bold">{currentUser?.role || 'Guest'}</span>
            ) does not possess sufficient privileges to perform or view the requested action:
          </p>
          {attemptedPage && (
            <p className="font-mono text-[11px] text-red-900 bg-white/80 p-1.5 rounded border border-red-200">
              Target: {attemptedPage}
            </p>
          )}
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Please consult the Role Permission Matrix or switch to an authorized user role (e.g. Administrator or Emergency Operator).
        </p>

        <div className="pt-2">
          <button
            id="access-denied-back-btn"
            onClick={onBackToDashboard}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
}
