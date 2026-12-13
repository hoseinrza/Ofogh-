'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiError, getToken, setToken, type ApiUser } from '@/lib/api';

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
    if (!getToken()) {
      setUser(null);
      setReady(true);
      return;
    }

    try {
      const { data } = await api<{ data: ApiUser }>('/api/auth/me');
      setUser(data);
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        setToken(null);
      }
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const loginWithOtp = useCallback(async (phone: string, code: string) => {
    const result = await api<{ token: string; data: ApiUser }>('/api/auth/otp/verify', {
      method: 'POST',
      json: { phone, code },
    });
    setToken(result.token);
    setUser(result.data);
    return result.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      // even if the server call fails, clear the local session
    }
    setToken(null);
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
