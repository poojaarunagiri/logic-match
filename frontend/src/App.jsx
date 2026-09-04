import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";

// Public Pages
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

// Recruiter Pages
import { RecruiterDashboard } from "./pages/RecruiterDashboard";
import { CreateJobPage } from "./pages/CreateJobPage";
import { ManageJobsPage } from "./pages/ManageJobsPage";
import { ApplicantsPage } from "./pages/ApplicantsPage";
import { CandidateAnalysisPage } from "./pages/CandidateAnalysisPage";
import { MatchingResultsPage } from "./pages/MatchingResultsPage";
import { ReportsPage } from "./pages/ReportsPage";

// Candidate Pages
import { CandidateDashboard } from "./pages/CandidateDashboard";
import { CandidateProfilePage } from "./pages/CandidateProfilePage";
import { ResumeUploadPage } from "./pages/ResumeUploadPage";
import { AvailableJobsPage } from "./pages/AvailableJobsPage";
import { MyApplicationsPage } from "./pages/MyApplicationsPage";
import { MyMatchResultsPage } from "./pages/MyMatchResultsPage";

// Shared Discrete Math Page
import { PredicateExplorerPage } from "./pages/PredicateExplorerPage";

function AppContent() {
  const { user, isAuthenticated, role, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedJobId, setSelectedJobId] = useState(1);
  const [selectedCandidateId, setSelectedCandidateId] = useState(1);

  // Sync default page on login/logout
  useEffect(() => {
    if (isAuthenticated) {
      if (currentPage === "login" || currentPage === "register") {
        setCurrentPage(role === "recruiter" ? "recruiter-dashboard" : "candidate-dashboard");
      }
    }
  }, [isAuthenticated, role]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white font-mono text-xs">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p>Initializing LogicMatch Discrete Math Engine...</p>
        </div>
      </div>
    );
  }

  const isPublicPage = ["home", "login", "register"].includes(currentPage) && !isAuthenticated;
  const isStandAloneExplorer = currentPage === "predicate-explorer" && !isAuthenticated;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {/* Main Layout */}
      {isPublicPage || isStandAloneExplorer ? (
        <main className="flex-1">
          {currentPage === "home" && <HomePage setCurrentPage={setCurrentPage} />}
          {currentPage === "login" && <LoginPage setCurrentPage={setCurrentPage} />}
          {currentPage === "register" && <RegisterPage setCurrentPage={setCurrentPage} />}
          {currentPage === "predicate-explorer" && <PredicateExplorerPage />}
        </main>
      ) : (
        <div className="flex-1 flex flex-col md:flex-row">
          {/* Dashboard Sidebar */}
          <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

          {/* Dashboard Main Content Area */}
          <main className="flex-1 overflow-y-auto bg-slate-50 min-h-[calc(100vh-4rem)]">
            {/* Recruiter Views */}
            {currentPage === "recruiter-dashboard" && (
              <RecruiterDashboard
                setCurrentPage={setCurrentPage}
                setSelectedJobId={setSelectedJobId}
                setSelectedCandidateId={setSelectedCandidateId}
              />
            )}
            {currentPage === "create-job" && <CreateJobPage setCurrentPage={setCurrentPage} />}
            {currentPage === "manage-jobs" && (
              <ManageJobsPage
                setCurrentPage={setCurrentPage}
                setSelectedJobId={setSelectedJobId}
              />
            )}
            {currentPage === "applicants" && (
              <ApplicantsPage
                setCurrentPage={setCurrentPage}
                setSelectedJobId={setSelectedJobId}
                setSelectedCandidateId={setSelectedCandidateId}
              />
            )}
            {currentPage === "candidate-analysis" && (
              <CandidateAnalysisPage
                initialJobId={selectedJobId}
                initialCandidateId={selectedCandidateId}
                setCurrentPage={setCurrentPage}
              />
            )}
            {currentPage === "matching-results" && (
              <MatchingResultsPage
                initialJobId={selectedJobId}
                setCurrentPage={setCurrentPage}
                setSelectedJobId={setSelectedJobId}
                setSelectedCandidateId={setSelectedCandidateId}
              />
            )}
            {currentPage === "reports" && <ReportsPage />}

            {/* Candidate Views */}
            {currentPage === "candidate-dashboard" && (
              <CandidateDashboard
                setCurrentPage={setCurrentPage}
                setSelectedJobId={setSelectedJobId}
              />
            )}
            {currentPage === "candidate-profile" && <CandidateProfilePage />}
            {currentPage === "resume-upload" && <ResumeUploadPage setCurrentPage={setCurrentPage} />}
            {currentPage === "available-jobs" && (
              <AvailableJobsPage
                initialJobId={selectedJobId}
                setCurrentPage={setCurrentPage}
                setSelectedJobId={setSelectedJobId}
              />
            )}
            {currentPage === "my-applications" && (
              <MyApplicationsPage
                setCurrentPage={setCurrentPage}
                setSelectedJobId={setSelectedJobId}
              />
            )}
            {currentPage === "my-match-results" && (
              <MyMatchResultsPage
                initialJobId={selectedJobId}
                setCurrentPage={setCurrentPage}
              />
            )}

            {/* Shared Discrete Math Engine */}
            {currentPage === "predicate-explorer" && <PredicateExplorerPage />}
            {currentPage === "home" && <HomePage setCurrentPage={setCurrentPage} />}
          </main>
        </div>
      )}

      {/* Global Academic Capstone Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p className="font-semibold text-slate-700">
            LogicMatch — Predicate Logic-Based Resume Screening System
          </p>
          <p className="text-[11px] text-slate-400 font-mono">
            Discrete Mathematics Capstone Project · First-Order Predicate Calculus · Modus Ponens · Set Theory · Relations
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
