import React from 'react';
import { LayoutDashboard, Terminal, Route, Info, Eye } from 'lucide-react';
import { ROLES } from '../utils/auth';

export function Sidebar({ currentPage, onNavigate, currentUser }) {
  const role = currentUser?.role;
  const isSafetyManager = role === ROLES.SAFETY_MANAGER;

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      desc: 'System overview & pipeline'
    },
    {
      id: 'compiler',
      label: 'Compiler Workspace',
      icon: Terminal,
      badge: isSafetyManager ? 'View Only' : null,
      desc: 'Lexical, Syntax, Semantic, IR & Opt'
    },
    {
      id: 'emergency-route',
      label: 'Emergency Route',
      icon: Route,
      desc: 'Dijkstra route generation'
    },
    {
      id: 'about',
      label: 'About Project',
      icon: Info,
      desc: 'Modules & project architecture'
    }
  ];

  return (
    <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
      {/* Navigation Links */}
      <div className="p-4 space-y-1">
        <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Navigation
        </p>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition text-left ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  <Eye className="w-2.5 h-2.5" />
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Role Notice Card */}
      <div className="mt-auto p-4 border-t border-slate-100">
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
          <p className="font-semibold text-slate-700">Access Role</p>
          <p className="text-slate-600 mt-0.5">{role || 'Guest'}</p>
          {isSafetyManager && (
            <p className="text-[11px] text-amber-700 font-medium mt-1">
              • Rule modifications restricted
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
