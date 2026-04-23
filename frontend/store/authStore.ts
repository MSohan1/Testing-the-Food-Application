import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/lib/adapters';

interface AuthState {
  user: User | null;
  isHydrated: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isHydrated: false,
      setUser: (user) => set({ user }),
      logout: () => {
        set({ user: null });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('propstudio_access_token');
          localStorage.removeItem('propstudio_refresh_token');
        }
      },
      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: 'propstudio_auth',
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);
