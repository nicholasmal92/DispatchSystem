import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Constants from 'expo-constants';

interface DriverAuthSession {
  token: string;
  driverId: string;
  phone: string;
}

interface DriverAuthContextValue {
  session: DriverAuthSession | null;
  requesting: boolean;
  verifying: boolean;
  error: string | null;
  requestCode: (phone: string) => Promise<boolean>;
  verifyCode: (phone: string, code: string) => Promise<boolean>;
  logout: () => void;
  apiBase: string;
  withAuthHeaders: (headers?: Record<string,string>) => Record<string,string>;
}

const DriverAuthContext = createContext<DriverAuthContextValue | undefined>(undefined);

const DEFAULT_BASE_URL = 'http://localhost:7000/api';
function resolveApiBase() {
  const extra = Constants.expoConfig?.extra?.apiUrl;
  return (typeof extra === 'string' && extra.length) ? extra : (process.env.EXPO_PUBLIC_API_URL || DEFAULT_BASE_URL);
}

const BASIC_AUTH_USER = 'admin';
const BASIC_AUTH_PASS = 'admin';
const BASIC_HEADER = 'Basic ' + btoa(`${BASIC_AUTH_USER}:${BASIC_AUTH_PASS}`);

export function DriverAuthProvider({ children }: { children: React.ReactNode }) {
  const [apiBase] = useState(resolveApiBase);
  const [pendingPhone, setPendingPhone] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<DriverAuthSession | null>(() => {
    try { const raw = localStorage.getItem('driver.auth'); return raw ? JSON.parse(raw) : null; } catch { return null; }
  });

  useEffect(() => {
    if (session) {
      try { localStorage.setItem('driver.auth', JSON.stringify(session)); } catch { /* ignore */ }
    } else {
      try { localStorage.removeItem('driver.auth'); } catch { /* ignore */ }
    }
  }, [session]);

  const requestCode = useCallback(async (phone: string) => {
    setError(null); setRequesting(true);
    try {
      const res = await fetch(apiBase + '/driver/auth/request-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: BASIC_HEADER },
        body: JSON.stringify({ phone }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Request failed');
      setPendingPhone(phone);
      return true;
    } catch (e: any) {
      setError(e.message || 'Failed to request code');
      return false;
    } finally { setRequesting(false); }
  }, [apiBase]);

  const verifyCode = useCallback(async (phone: string, code: string) => {
    setError(null); setVerifying(true);
    try {
      const res = await fetch(apiBase + '/driver/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: BASIC_HEADER },
        body: JSON.stringify({ phone, code }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Verification failed');
      setSession({ token: json.token, driverId: json.driverId, phone });
      setPendingPhone(null);
      return true;
    } catch (e: any) {
      setError(e.message || 'Failed to verify code');
      return false;
    } finally { setVerifying(false); }
  }, [apiBase]);

  const logout = useCallback(() => {
    setSession(null);
  }, []);

  const withAuthHeaders = useCallback((headers: Record<string,string> = {}) => {
    const h: Record<string,string> = { ...headers, Authorization: BASIC_HEADER };
    if (session?.token) h['X-Driver-Token'] = session.token; // may use Bearer later if endpoints secured
    return h;
  }, [session]);

  const value = useMemo<DriverAuthContextValue>(() => ({
    session,
    requesting,
    verifying,
    error,
    requestCode,
    verifyCode,
    logout,
    apiBase,
    withAuthHeaders,
  }), [session, requesting, verifying, error, requestCode, verifyCode, logout, apiBase, withAuthHeaders]);

  return <DriverAuthContext.Provider value={value}>{children}</DriverAuthContext.Provider>;
}

export function useDriverAuth() {
  const ctx = useContext(DriverAuthContext);
  if (!ctx) throw new Error('useDriverAuth must be used inside DriverAuthProvider');
  return ctx;
}
