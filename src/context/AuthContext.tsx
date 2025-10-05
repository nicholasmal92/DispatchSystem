import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type Role = "admin" | "dispatcher" | "driver";

type UserRecord = {
  email: string;
  password: string;
  name: string;
  role: Role;
};

type AuthState = {
  user: UserRecord | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
};

const users: UserRecord[] = [
  { email: "ops@boxhilltowing.com", password: "dispatch123", name: "Dispatcher", role: "dispatcher" },
  { email: "owner@boxhilltowing.com", password: "admin123", name: "Administrator", role: "admin" },
  { email: "driver@boxhilltowing.com", password: "driver123", name: "Sarah Lee", role: "driver" },
];

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  const login = async (email: string, password: string) => {
    const match = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!match || match.password !== password) {
      setError("Invalid credentials. Double-check email and password.");
      throw new Error("Invalid credentials");
    }
    setUser(match);
    setError(null);
  };

  const logout = () => {
    setUser(null);
    setError(null);
  };

  const clearError = () => setError(null);

  const value = useMemo(() => ({ user, login, logout, error, clearError }), [user, error]);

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

export type { Role, UserRecord };

