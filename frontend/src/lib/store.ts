import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  role: string;
}

interface AuthStore {
  showLoginModal: boolean;
  showRegisterModal: boolean;
  user: User | null;
  isAuthenticated: boolean;
  openLogin: () => void;
  openRegister: () => void;
  closeModals: () => void;
  switchToRegister: () => void;
  switchToLogin: () => void;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  showLoginModal: false,
  showRegisterModal: false,
  user: null,
  isAuthenticated: false,
  
  openLogin: () => set({ showLoginModal: true, showRegisterModal: false }),
  openRegister: () => set({ showLoginModal: false, showRegisterModal: true }),
  closeModals: () => set({ showLoginModal: false, showRegisterModal: false }),
  switchToRegister: () => set({ showLoginModal: false, showRegisterModal: true }),
  switchToLogin: () => set({ showLoginModal: true, showRegisterModal: false }),
  
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
    set({ user: null, isAuthenticated: false });
    window.location.href = '/';
  },
}));
