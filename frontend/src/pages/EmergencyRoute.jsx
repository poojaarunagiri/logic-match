import React, { useState } from 'react';
import { Route, Navigation, RotateCcw, AlertCircle, ShieldAlert, ShieldCheck } from 'lucide-react';
import { STATIONS, EMERGENCY_TYPES, generateSafeRoute } from '../utils/routeAlgorithm';
import { MetroGraph } from '../components/MetroGraph';

export function EmergencyRoute({ currentUser, prefillBlockedStation, prefillEmergencyType }) {
  const [emergencyType, setEmergencyType] = useState(prefillEmergencyType || 'Fire');
  const [affectedStation, setAffectedStation] = useState(prefillBlockedStation || 'Museum');
  const [source, setSource] = useState('Central');
  const [destination, setDestination] = useState('Airport');

  const [routeResult, setRouteResult] = useState(() => {
    // Generate initial valid route for demo showcase
    return generateSafeRoute({
      source: 'Central',
      destination: 'Airport',
      affectedStation: 'Museum',
      emergencyType: 'Fire'
    });
  });

  const [errorMessage, setErrorMessage] = useState('');

  // Handle Route Generation
  const handleGenerateRoute = (e) => {
    e?.preventDefault();
    setErrorMessage('');

    if (source === destination) {
      setErrorMessage('Source and destination must be different.');
      setRouteResult(null);
      return;
    }

    if (source === affectedStation) {
      setErrorMessage(`Source station '${source}' is currently blocked due to emergency (${emergencyType}).`);
      setRouteResult(null);
      return;
    }

    if (destination === affectedStation) {
      setErrorMessage(`Destination station '${destination}' is currently blocked due to emergency (${emergencyType}).`);
      setRouteResult(null);
      return;
    }

    const result = generateSafeRoute({
      source,
      destination,
      affectedStation,
      emergencyType
    });

    if (!result.success) {
      setErrorMessage(result.error || 'No safe route available for the selected emergency condition.');
      setRouteResult(result);
    } else {
      setRouteResult(result);
    }
  };

  // Handle Reset Route
  const handleResetRoute = () => {
    setSource('Central');
    setDestination('Airport');
    setAffectedStation('Museum');
    setEmergencyType('Fire');
    setErrorMessage('');
    setRouteResult(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <Route className="w-5 h-5 text-blue-600" />
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Emergency Passenger Route Generation
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Module 3 Routing Implementation: Graph-theoretic Dijkstra routing engine calculating fail-safe passenger paths during station blockades.
        </p>
      </div>

      {/* Input Parameters Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            Emergency Scenario &amp; Passenger Routing Parameters
          </h2>
          <span className="text-xs text-slate-500">8 Stations Connected</span>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleGenerateRoute} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Emergency Type */}
            <div>
              <label htmlFor="emergency-type-select" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Emergency Type
              </label>
              <select
                id="emergency-type-select"
                value={emergencyType}
                onChange={e => setEmergencyType(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-slate-800"
              >
                {EMERGENCY_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Affected Station */}
            <div>
              <label htmlFor="affected-station-select" className="block text-xs font-bold text-red-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <span>Affected Station (Blocked)</span>
              </label>
              <select
                id="affected-station-select"
                value={affectedStation}
                onChange={e => setAffectedStation(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-red-50/50 border border-red-300 text-red-900 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 font-bold"
              >
                {STATIONS.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* Passenger Source */}
            <div>
              <label htmlFor="source-station-select" className="block text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1.5">
                Passenger Source
              </label>
              <select
                id="source-station-select"
                value={source}
                onChange={e => setSource(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-emerald-50/50 border border-emerald-300 text-emerald-900 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-semibold"
              >
                {STATIONS.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* Passenger Destination */}
            <div>
              <label htmlFor="destination-station-select" className="block text-xs font-bold text-blue-700 uppercase tracking-wider mb-1.5">
                Passenger Destination
              </label>
              <select
                id="destination-station-select"
                value={destination}
                onChange={e => setDestination(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-blue-50/50 border border-blue-300 text-blue-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold"
              >
                {STATIONS.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            <button
              id="reset-route-btn"
              type="button"
              onClick={handleResetRoute}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-xs transition"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Route</span>
            </button>

            <button
              id="generate-route-btn"
              type="submit"
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Generate Safe Route</span>
            </button>
          </div>
        </form>
      </div>

      {/* Visual Metro Graph Component */}
      <MetroGraph
        source={source}
        destination={destination}
        affectedStation={affectedStation}
        routeResult={routeResult}
      />

      {/* Route Result Panel (Section 20) */}
      {routeResult && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Emergency Passenger Route Results
            </h3>

            {/* Route Status */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Route Status:</span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                routeResult.status === 'Safe'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : 'bg-red-100 text-red-800 border-red-300'
              }`}>
                {routeResult.status}
              </span>
            </div>
          </div>

          {routeResult.success ? (
            <div className="space-y-4">
              {/* Generated Safe Route String */}
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-lg">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 block mb-1">
                  Generated Safe Route
                </span>
                <div className="text-base sm:text-lg font-mono font-extrabold text-emerald-800">
                  {routeResult.pathFormatted}
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 font-medium block">Number of Stations</span>
                  <span className="text-lg font-bold text-slate-800 mt-0.5 block">{routeResult.stationCount}</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[11px] text-slate-500 font-medium block">Estimated Network Distance</span>
                  <span className="text-lg font-bold text-blue-700 mt-0.5 block">{routeResult.estimatedDistance} km</span>
                </div>

                <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                  <span className="text-[11px] text-red-700 font-medium block">Affected Station Avoided</span>
                  <span className="text-sm font-bold text-red-900 mt-1 block truncate">
                    {routeResult.affectedStation} ({routeResult.emergencyType})
                  </span>
                </div>

                <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                  <span className="text-[11px] text-emerald-700 font-medium block">Routing Algorithm</span>
                  <span className="text-sm font-bold text-emerald-800 mt-1 block">Dijkstra Shortest Path</span>
                </div>
              </div>

              {/* Recommendation */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700">
                <strong className="text-slate-900">Route Recommendation: </strong>
                {routeResult.recommendation}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-900 space-y-1">
              <div className="font-bold text-sm">No safe route available for the selected emergency condition.</div>
              <p className="text-red-700">{routeResult.recommendation || routeResult.error}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
