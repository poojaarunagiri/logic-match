import React, { createContext, useContext, useState, useEffect } from "react";
import { api, getAuthToken, setAuthToken, removeAuthToken, getStoredUser, setStoredUser, removeStoredUser } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [token, setToken] = useState(getAuthToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifyToken() {
      const storedToken = getAuthToken();
      if (storedToken) {
        try {
          const res = await api.getMe();
          setUser(res.user);
          setStoredUser(res.user);
        } catch (e) {
          console.error("Token verification failed:", e);
          removeAuthToken();
          removeStoredUser();
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    }
    verifyToken();
  }, []);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    setAuthToken(res.token);
    setStoredUser(res.user);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    setAuthToken(res.token);
    setStoredUser(res.user);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    removeAuthToken();
    removeStoredUser();
    setUser(null);
    setToken(null);
  };

  // Quick 1-click Demo Switcher
  const switchDemoUser = async (demoEmail, demoPassword) => {
    try {
      return await login(demoEmail, demoPassword);
    } catch (err) {
      console.error("Demo login error:", err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        role: user?.role || "guest",
        isAuthenticated: !!user,
        login,
        register,
        logout,
        switchDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
