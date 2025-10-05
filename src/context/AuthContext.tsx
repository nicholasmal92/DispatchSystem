import { createContext, useContext, useMemo, useState, type ReactNode, useEffect } from "react";

type Role = "admin" | "dispatcher" | "driver";

interface BackendUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

type AuthState = {
  user: BackendUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
  loading: boolean;
};

// Default API base updated to port 7000 (previously 4004 -> 4000)
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:7000/api";

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<BackendUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // attempt to restore from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("auth.session");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.token) {
          setToken(parsed.token);
          setUser(parsed.user || null);
        }
      } catch { /* ignore */ }
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Login failed');
      }
      const data = await res.json();
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('auth.session', JSON.stringify({ token: data.token, user: data.user }));
    } catch (e: any) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('auth.session');
  };

  const clearError = () => setError(null);

  const value = useMemo(() => ({ user, token, login, logout, error, clearError, loading }), [user, token, error, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export type { Role, BackendUser };

