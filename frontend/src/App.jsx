import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Compiler } from './pages/Compiler';
import { EmergencyRoute } from './pages/EmergencyRoute';
import { About } from './pages/About';
import { AccessDenied } from './pages/AccessDenied';

import { getCurrentUser, logoutUser, checkPermission, ROLES } from './utils/auth';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [targetCompilerSection, setTargetCompilerSection] = useState('all');
  const [attemptedForbiddenPage, setAttemptedForbiddenPage] = useState('');

  // Cross-module data transfer (from Intermediate Code to Emergency Route)
  const [routePrefills, setRoutePrefills] = useState({
    affectedStation: 'Museum',
    emergencyType: 'Fire'
  });

  // Keep session synced
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      setCurrentPage('login');
    }
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setCurrentPage('login');
  };

  // Safe navigation with permission checks
  const handleNavigate = (pageName, options = {}) => {
    if (!currentUser) {
      setCurrentPage('login');
      return;
    }

    if (pageName === 'dashboard') {
      setCurrentPage('dashboard');
    } else if (pageName === 'compiler') {
      if (checkPermission(currentUser.role, 'canAccessCompiler')) {
        if (options.section) {
          setTargetCompilerSection(options.section);
        }
        setCurrentPage('compiler');
      } else {
        setAttemptedForbiddenPage('Compiler Workspace');
        setCurrentPage('access-denied');
      }
    } else if (pageName === 'emergency-route') {
      if (checkPermission(currentUser.role, 'canAccessEmergencyRoute')) {
        setCurrentPage('emergency-route');
      } else {
        setAttemptedForbiddenPage('Emergency Route Generation');
        setCurrentPage('access-denied');
      }
    } else if (pageName === 'about') {
      if (checkPermission(currentUser.role, 'canViewAbout')) {
        setCurrentPage('about');
      } else {
        setAttemptedForbiddenPage('About Project');
        setCurrentPage('access-denied');
      }
    } else if (pageName === 'access-denied') {
      setCurrentPage('access-denied');
    } else {
      setCurrentPage('dashboard');
    }

    // Scroll to top upon navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Compiler -> Route integration handler
  const handleApplyToRoute = (stationName, conditionVar) => {
    let matchedType = 'Station Blockage';
    if (conditionVar?.includes('fire')) matchedType = 'Fire';
    else if (conditionVar?.includes('crowd')) matchedType = 'Platform Overcrowding';
    else if (conditionVar?.includes('medical')) matchedType = 'Medical Emergency';

    setRoutePrefills({
      affectedStation: stationName,
      emergencyType: matchedType
    });

    handleNavigate('emergency-route');
  };

  // If not logged in, always render Login page
  if (!currentUser || currentPage === 'login') {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans antialiased text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* Top Fixed / Sticky Navigation Bar */}
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        currentPage={currentPage}
        onNavigate={handleNavigate}
      />

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Role-Aware Sidebar */}
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          currentUser={currentUser}
        />

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full">
          {currentPage === 'dashboard' && (
            <Dashboard
              onNavigate={handleNavigate}
              currentUser={currentUser}
            />
          )}

          {currentPage === 'compiler' && (
            <Compiler
              currentUser={currentUser}
              onApplyToRoute={handleApplyToRoute}
              targetSection={targetCompilerSection}
            />
          )}

          {currentPage === 'emergency-route' && (
            <EmergencyRoute
              currentUser={currentUser}
              prefillBlockedStation={routePrefills.affectedStation}
              prefillEmergencyType={routePrefills.emergencyType}
            />
          )}

          {currentPage === 'about' && (
            <About />
          )}

          {currentPage === 'access-denied' && (
            <AccessDenied
              currentUser={currentUser}
              attemptedPage={attemptedForbiddenPage}
              onBackToDashboard={() => handleNavigate('dashboard')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
