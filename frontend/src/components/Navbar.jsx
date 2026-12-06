import React from 'react';
import { LogOut, Train } from 'lucide-react';
import { ROLES } from '../utils/auth';

export function Navbar({ currentUser, onLogout, currentPage, onNavigate }) {
  const role = currentUser?.role;

  const getRoleBadge = () => {
    switch (role) {
      case ROLES.ADMINISTRATOR:
        return {
          bg: 'bg-purple-100 text-purple-800 border-purple-300',
          dot: 'bg-purple-600',
          label: 'Administrator'
        };
      case ROLES.SAFETY_MANAGER:
        return {
          bg: 'bg-blue-100 text-blue-800 border-blue-300',
          dot: 'bg-blue-600',
          label: 'Safety Manager (Audit)'
        };
      case ROLES.OPERATOR:
      default:
        return {
          bg: 'bg-amber-100 text-amber-800 border-amber-300',
          dot: 'bg-amber-600',
          label: 'Emergency Operator'
        };
    }
  };

  const badge = getRoleBadge();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-2.5 text-left group focus:outline-hidden"
              title="Return to Dashboard"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs group-hover:bg-blue-700 transition">
                <Train className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-slate-900 tracking-tight text-sm sm:text-base flex items-center gap-1.5">
                  Metro Compiler Framework
                  <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-600 rounded">v1.0</span>
                </span>
                <span className="block text-[11px] text-slate-500 font-normal truncate max-w-[240px] sm:max-w-md">
                  Rule Translation • Code Optimization • Passenger Routing
                </span>
              </div>
            </button>
          </div>

          {/* User info and Logout */}
          <div className="flex items-center gap-3">
            {currentUser && (
              <div className="flex items-center gap-2">
                <div className={`hidden md:flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${badge.bg}`}>
                  <span className={`w-2 h-2 rounded-full ${badge.dot} animate-pulse`} />
                  <span>Logged in as: <strong>{currentUser.role}</strong></span>
                </div>

                <div className="text-right hidden sm:block md:hidden">
                  <span className="text-xs font-semibold text-slate-700 block">{currentUser.username}</span>
                  <span className="text-[10px] text-slate-500 block">{currentUser.role}</span>
                </div>

                <button
                  id="navbar-logout-btn"
                  onClick={onLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-red-50 hover:text-red-700 hover:border-red-200 border border-slate-200 rounded-md transition shadow-xs"
                  title="Logout and end session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
