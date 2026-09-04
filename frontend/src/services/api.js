const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export const getAuthToken = () => localStorage.getItem("logicmatch_token");
export const setAuthToken = (token) => localStorage.setItem("logicmatch_token", token);
export const removeAuthToken = () => localStorage.removeItem("logicmatch_token");

export const getStoredUser = () => {
  try {
    const data = localStorage.getItem("logicmatch_user");
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
};
export const setStoredUser = (user) => localStorage.setItem("logicmatch_user", JSON.stringify(user));
export const removeStoredUser = () => localStorage.removeItem("logicmatch_user");

async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // If not FormData, set Content-Type to application/json
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
  }
  return data;
}

export const api = {
  // Auth
  login: (email, password) => request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  getMe: () => request("/auth/me"),

  // Jobs
  getJobs: () => request("/jobs"),
  getJob: (id) => request(`/jobs/${id}`),
  createJob: (payload) => request("/jobs", { method: "POST", body: JSON.stringify(payload) }),
  deleteJob: (id) => request(`/jobs/${id}`, { method: "DELETE" }),
  toggleJobStatus: (id, isActive) => request(`/jobs/${id}/status`, { method: "PATCH", body: JSON.stringify({ is_active: isActive }) }),

  // Candidates & Resumes
  getCandidates: () => request("/candidates"),
  getCandidate: (id) => request(`/candidates/${id}`),
  uploadResume: (formData) => request("/candidates/upload-resume", { method: "POST", body: formData }),
  parseResumeText: (resume_text) => request("/candidates/upload-resume", { method: "POST", body: JSON.stringify({ resume_text }) }),
  updateCandidate: (id, payload) => request(`/candidates/${id}`, { method: "PUT", body: JSON.stringify(payload) }),

  // Applications & Matching
  applyForJob: (job_id, candidate_id) => request("/applications/apply", { method: "POST", body: JSON.stringify({ job_id, candidate_id }) }),
  getApplications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/applications${query ? `?${query}` : ""}`);
  },
  evaluateMatching: (job_id, candidate_id) => request(`/matching/evaluate/${job_id}/${candidate_id}`),
  getJobRankedCandidates: (job_id) => request(`/matching/job-ranked/${job_id}`),
  updateApplicationStatus: (app_id, status) => request(`/applications/${app_id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),

  // Discrete Mathematics
  getPredicates: () => request("/discrete-math/predicates"),
  getSetTheory: (job_id, candidate_id) => {
    const params = new URLSearchParams();
    if (job_id) params.append("job_id", job_id);
    if (candidate_id) params.append("candidate_id", candidate_id);
    return request(`/discrete-math/set-theory?${params.toString()}`);
  },
  getQuantifiers: () => request("/discrete-math/quantifiers"),
  getRelationsGraph: () => request("/discrete-math/relations-graph"),
  getTruthTable: (formula) => request(`/discrete-math/truth-table?formula=${encodeURIComponent(formula || "AND")}`),

  // Reports
  getRecruiterSummary: () => request("/reports/recruiter-summary"),
  getJobReport: (job_id) => request(`/reports/job-report/${job_id}`),
};
