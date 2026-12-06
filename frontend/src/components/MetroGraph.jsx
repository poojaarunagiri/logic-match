import React from 'react';
import { Navigation, CheckCircle } from 'lucide-react';
import { STATION_LAYOUT, METRO_EDGES } from '../utils/routeAlgorithm';

export function MetroGraph({
  source,
  destination,
  affectedStation,
  routeResult
}) {
  const safePath = routeResult?.path || [];
  const hasRoute = safePath.length > 0;
  const isBlocked = !!affectedStation;

  // Helper to check if edge is traversed in safePath
  const isEdgeInRoute = (from, to) => {
    if (!hasRoute) return false;
    for (let i = 0; i < safePath.length - 1; i++) {
      const u = safePath[i];
      const v = safePath[i + 1];
      if ((u === from && v === to) || (u === to && v === from)) {
        return true;
      }
    }
    return false;
  };

  // Check if edge connects directly to affected station
  const isEdgeBlocked = (from, to) => {
    return isBlocked && (from === affectedStation || to === affectedStation);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-600" />
            Interactive Metro Network Topology
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time graph visualization displaying active tracks, emergency blockades, and optimized passenger detours.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 border border-emerald-600 inline-block" />
            <span>Source</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-600 border border-blue-700 inline-block" />
            <span>Destination</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500 border border-red-600 inline-block" />
            <span>Blocked / Affected</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-1.5 bg-emerald-500 rounded inline-block" />
            <span>Safe Route</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="p-4 sm:p-6 bg-slate-950 text-white relative">
        <svg
          viewBox="0 0 800 480"
          className="w-full h-auto max-h-[460px] select-none"
        >
          {/* Subtle Grid Background */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.8" />
            </pattern>
            {/* Glow filters for active route */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <rect width="800" height="480" fill="#090d16" />
          <rect width="800" height="480" fill="url(#grid)" />

          {/* Render Metro Lines / Edges */}
          <g id="tracks">
            {METRO_EDGES.map((edge, idx) => {
              const p1 = STATION_LAYOUT[edge.from];
              const p2 = STATION_LAYOUT[edge.to];
              if (!p1 || !p2) return null;

              const inRoute = isEdgeInRoute(edge.from, edge.to);
              const blocked = isEdgeBlocked(edge.from, edge.to);

              let strokeColor = '#334155'; // default slate-700
              let strokeWidth = 3;
              let strokeDash = 'none';

              if (blocked) {
                strokeColor = '#7f1d1d'; // dark red
                strokeDash = '4,4';
              }

              if (inRoute) {
                strokeColor = '#10b981'; // emerald-500
                strokeWidth = 6;
              }

              return (
                <g key={idx}>
                  {/* Base Track Line */}
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDash}
                    strokeLinecap="round"
                    filter={inRoute ? 'url(#glow)' : undefined}
                  />

                  {/* Mid-point Distance Label */}
                  <g transform={`translate(${(p1.x + p2.x) / 2}, ${(p1.y + p2.y) / 2})`}>
                    <rect
                      x="-14"
                      y="-8"
                      width="28"
                      height="16"
                      rx="4"
                      fill="#0f172a"
                      stroke={inRoute ? '#10b981' : '#334155'}
                      strokeWidth="1"
                    />
                    <text
                      textAnchor="middle"
                      dy="3.5"
                      fill={inRoute ? '#34d399' : '#94a3b8'}
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {edge.distance}km
                    </text>
                  </g>
                </g>
              );
            })}
          </g>

          {/* Render Station Nodes */}
          <g id="stations">
            {Object.entries(STATION_LAYOUT).map(([name, pos]) => {
              const isSource = name === source;
              const isDest = name === destination;
              const isStationBlocked = name === affectedStation;
              const onRoute = safePath.includes(name);

              let nodeBg = '#1e293b';
              let nodeBorder = '#64748b';
              let nodeRadius = 18;

              if (isStationBlocked) {
                nodeBg = '#ef4444';
                nodeBorder = '#fca5a5';
              } else if (isSource) {
                nodeBg = '#10b981';
                nodeBorder = '#6ee7b7';
              } else if (isDest) {
                nodeBg = '#2563eb';
                nodeBorder = '#93c5fd';
              } else if (onRoute) {
                nodeBg = '#059669';
                nodeBorder = '#34d399';
              }

              return (
                <g key={name} transform={`translate(${pos.x}, ${pos.y})`}>
                  {/* Pulse wave if source or destination or blocked */}
                  {(isSource || isDest || isStationBlocked || onRoute) && (
                    <circle
                      r={nodeRadius + 7}
                      fill="none"
                      stroke={nodeBorder}
                      strokeWidth="2"
                      opacity="0.4"
                    />
                  )}

                  {/* Main Station Circle */}
                  <circle
                    r={nodeRadius}
                    fill={nodeBg}
                    stroke={nodeBorder}
                    strokeWidth="3"
                    className="transition-all duration-300"
                  />

                  {/* Station Code Badge */}
                  <text
                    textAnchor="middle"
                    dy="4"
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {isStationBlocked ? '✖' : pos.badge}
                  </text>

                  {/* Station Name Label */}
                  <text
                    textAnchor="middle"
                    dy={nodeRadius + 18}
                    fill={isStationBlocked ? '#f87171' : onRoute ? '#6ee7b7' : '#e2e8f0'}
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="sans-serif"
                  >
                    {name}
                  </text>

                  {/* Station Sub-badge */}
                  <text
                    textAnchor="middle"
                    dy={nodeRadius + 30}
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="sans-serif"
                  >
                    {isStationBlocked
                      ? 'BLOCKED'
                      : isSource
                      ? 'SOURCE'
                      : isDest
                      ? 'DESTINATION'
                      : pos.line}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Status Overlay Pill */}
        <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Graph Status: <strong>8 Stations • 13 Bidirectional Segments</strong></span>
        </div>
      </div>

      {/* Route Sequence Bottom Bar */}
      {hasRoute && (
        <div className="p-4 bg-emerald-50/70 border-t border-emerald-200">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <span className="text-xs font-bold text-emerald-900 block">
                  Active Safe Passenger Trajectory:
                </span>
                <span className="text-sm font-extrabold text-emerald-800 font-mono">
                  {routeResult.pathFormatted}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold text-emerald-800">
              <span>Stations: <strong>{routeResult.stationCount}</strong></span>
              <span>Estimated Network Distance: <strong>{routeResult.estimatedDistance} km</strong></span>
              <span className="px-2 py-0.5 bg-emerald-200/80 text-emerald-900 rounded font-bold">
                Bypassed: {routeResult.affectedStation}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
