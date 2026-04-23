'use client';

import { ReactNode, useEffect } from 'react';
import { QueryProvider } from './QueryProvider';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { authApi, tokenStorage } from '@/lib/api';

function AuthHydrator() {
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    // On startup: if we have a stored token, verify it's still valid
    // by fetching /api/auth/me. If it fails, clear stale auth state.
    const token = tokenStorage.getAccess();
    if (!token) return;

    authApi.me().catch(() => {
      // Token is invalid or expired and refresh also failed → clear
      logout();
    }).then((user) => {
      if (user) setUser(user);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

export const Providers = ({ children }: { children: ReactNode }) => {
  return (
    <QueryProvider>
      <AuthHydrator />
      {children}
      <Toaster position="top-right" richColors closeButton />
    </QueryProvider>
  );
};
