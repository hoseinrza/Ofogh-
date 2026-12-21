'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, type ApiUser } from '@/lib/api';

type SessionValue = {
  user: ApiUser | null;
  ready: boolean;
  loginWithOtp: (phone: string, code: string) => Promise<ApiUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  updateUser: (user: ApiUser) => void;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    // The httpOnly session cookie identifies the user; a 401 simply means logged out.
    try {
      const { data } = await api<{ data: ApiUser }>('/api/auth/me');
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const loginWithOtp = useCallback(async (phone: string, code: string) => {
    const result = await api<{ data: ApiUser }>('/api/auth/otp/verify', {
      method: 'POST',
      json: { phone, code },
    });
    setUser(result.data);
    return result.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      // even if the server call fails, clear the local session
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, loginWithOtp, logout, refresh, updateUser: setUser }),
    [user, ready, loginWithOtp, logout, refresh],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used inside SessionProvider');
  return context;
}
