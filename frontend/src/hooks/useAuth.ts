/**
 * useAuth Hook
 * 
 * Custom hook for authentication operations per CODING_STANDARDS.md
 * Encapsulates auth state management and API calls
 * 
 * @example
 * ```tsx
 * const { user, isAuthenticated, login, logout, register } = useAuth();
 * 
 * await login('user@example.com', 'password123');
 * await register('new@example.com', 'password123', 'USER');
 * logout();
 * ```
 */

import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { logger } from '@/lib/logger';

const authLogger = logger.createScoped('useAuth');

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  role?: string;
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export function useAuth() {
  const { user, isAuthenticated, setUser, logout: storeLogout } = useAuthStore();

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: LoginCredentials) => {
      authLogger.info('Login attempt', { email });
      const { data } = await api.post<AuthResponse>('/auth/login', {
        email,
        password,
      });
      return data;
    },
    onSuccess: (data) => {
      authLogger.info('Login successful', { userId: data.user.id });
      
      // Store tokens
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      
      // Update auth state
      setUser(data.user);
      
      showToast('Welcome back!', 'success');
    },
    onError: (error: any) => {
      authLogger.error('Login failed', error);
      
      const message = error.response?.data?.message || 'Invalid email or password';
      showToast(message, 'error');
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: async ({ email, password, role = 'USER' }: RegisterData) => {
      authLogger.info('Registration attempt', { email, role });
      const { data } = await api.post<AuthResponse>('/auth/register', {
        email,
        password,
        role,
      });
      return data;
    },
    onSuccess: (data) => {
      authLogger.info('Registration successful', { userId: data.user.id });
      
      // Store tokens
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      
      // Update auth state
      setUser(data.user);
      
      showToast('Account created successfully!', 'success');
    },
    onError: (error: any) => {
      authLogger.error('Registration failed', error);
      
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      showToast(message, 'error');
    },
  });

  // Logout function
  const logout = () => {
    authLogger.info('User logout', { userId: user?.id });
    storeLogout();
  };

  // Login function
  const login = async (email: string, password: string) => {
    return loginMutation.mutateAsync({ email, password });
  };

  // Register function
  const register = async (email: string, password: string, role?: string) => {
    return registerMutation.mutateAsync({ email, password, role });
  };

  return {
    // State
    user,
    isAuthenticated,
    
    // Actions
    login,
    register,
    logout,
    
    // Loading states
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    
    // Errors
    loginError: loginMutation.error,
    registerError: registerMutation.error,
  };
}
