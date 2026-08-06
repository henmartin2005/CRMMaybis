import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { staffApi, clientApi, saveToken, getToken, clearToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ kind, children }) {
  const api = kind === "staff" ? staffApi : clientApi;
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async () => {
    const token = getToken(kind);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch {
      clearToken(kind);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [api, kind]);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    saveToken(kind, data.access_token);
    await loadMe();
  };

  const logout = () => {
    clearToken(kind);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, api, kind }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
