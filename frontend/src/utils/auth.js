// Role-Based Access Control (RBAC) System
export const ROLES = {
  OPERATOR: 'Emergency Operator',
  SAFETY_MANAGER: 'Safety Manager',
  ADMINISTRATOR: 'Administrator'
};

export const DEMO_CREDENTIALS = [
  {
    role: ROLES.OPERATOR,
    username: 'operator',
    password: 'operator123',
    description: 'Can edit emergency rules, run full compiler pipeline, and generate safe routes.'
  },
  {
    role: ROLES.SAFETY_MANAGER,
    username: 'manager',
    password: 'manager123',
    description: 'Audits emergency rules and routes in view-only mode; cannot modify compiler rules or reset analysis.'
  },
  {
    role: ROLES.ADMINISTRATOR,
    username: 'admin',
    password: 'admin123',
    description: 'Full system administrative access to all compiler modules, routing algorithms, and system resets.'
  }
];

// Permissions mapping according to the specified permission matrix
export const PERMISSIONS = {
  [ROLES.OPERATOR]: {
    canViewDashboard: true,
    canAccessCompiler: true,
    canModifyCompilerInput: true,
    canRunAnalysis: true,
    canResetAnalysis: true,
    canAccessEmergencyRoute: true,
    canGenerateRoute: true,
    canResetRoute: true,
    canViewResults: true,
    canViewAbout: true,
    isViewOnlyCompiler: false
  },
  [ROLES.SAFETY_MANAGER]: {
    canViewDashboard: true,
    canAccessCompiler: true,
    canModifyCompilerInput: false,
    canRunAnalysis: false, // Compiler results are view-only
    canResetAnalysis: false,
    canAccessEmergencyRoute: true,
    canGenerateRoute: true,
    canResetRoute: true,
    canViewResults: true,
    canViewAbout: true,
    isViewOnlyCompiler: true
  },
  [ROLES.ADMINISTRATOR]: {
    canViewDashboard: true,
    canAccessCompiler: true,
    canModifyCompilerInput: true,
    canRunAnalysis: true,
    canResetAnalysis: true,
    canAccessEmergencyRoute: true,
    canGenerateRoute: true,
    canResetRoute: true,
    canViewResults: true,
    canViewAbout: true,
    isViewOnlyCompiler: false
  }
};

const STORAGE_KEY = 'metro_compiler_auth_user';

export function getCurrentUser() {
  try {
    if (typeof window === 'undefined') return null;
    const raw = (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(STORAGE_KEY) : null) ||
                (typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function loginUser(username, password, selectedRole) {
  const cleanUser = (username || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();
  const cleanRole = (selectedRole || '').trim();

  const matched = DEMO_CREDENTIALS.find(
    cred =>
      cred.username.toLowerCase() === cleanUser &&
      cred.password === cleanPass &&
      cred.role === cleanRole
  );

  if (!matched) {
    return {
      success: false,
      error: 'Invalid credentials or role selection. Please verify your username, password, and selected role.'
    };
  }

  const sessionData = {
    username: matched.username,
    role: matched.role,
    loggedInAt: new Date().toISOString()
  };

  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sessionData));
    } else if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionData));
    }
  } catch (e) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionData));
      }
    } catch (err) {
      // Storage unavailable, in-memory state will persist during session
    }
  }

  return {
    success: true,
    user: sessionData
  };
}

export function logoutUser() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(STORAGE_KEY);
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (e) {
    // ignore
  }
}

export function checkPermission(role, permissionKey) {
  if (!role || !PERMISSIONS[role]) return false;
  return !!PERMISSIONS[role][permissionKey];
}
