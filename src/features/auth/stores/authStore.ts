import { create } from 'zustand';
import type { User } from 'firebase/auth';

// Authentication state shared across the application.
// `initialized` stays false until Firebase finishes resolving the initial session.
interface AuthState {
  user: User | null;
  initialized: boolean;
  authLoading: boolean;
  setUser: (user: User | null) => void;
  setInitialized: (initialized: boolean) => void;
  setAuthLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initialized: false,
  authLoading: false,
  setUser: (user) => set({ user }),
  setInitialized: (initialized) => set({ initialized }),
  setAuthLoading: (authLoading) => set({ authLoading }),
}));