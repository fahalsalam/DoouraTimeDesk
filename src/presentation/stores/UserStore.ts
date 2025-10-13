import { create } from 'zustand';
import { User } from '../../core/entities/User';
import { LocalStorage } from '../../infrastructure/storage/LocalStorage';

interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setUser: (user: User) => void;
  clearUser: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  loadUserFromStorage: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  setUser: (user: User) => {
    LocalStorage.saveUser(user);
    set({ user, isAuthenticated: true, error: null });
  },

  clearUser: () => {
    LocalStorage.removeAuth();
    set({ user: null, isAuthenticated: false, error: null });
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  loadUserFromStorage: () => {
    const user = LocalStorage.getUser();
    if (user) {
      set({ user, isAuthenticated: true });
    }
  }
}));
