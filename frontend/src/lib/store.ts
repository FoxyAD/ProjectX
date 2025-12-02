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
    // Tokens are in httpOnly cookies, cleared by backend /auth/logout endpoint
    // per SECURITY_PLAN.md line 8
    set({ user: null, isAuthenticated: false });
    window.location.href = '/';
  },
}));
