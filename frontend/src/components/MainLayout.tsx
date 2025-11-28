'use client';
import { ReactNode, useState, useEffect } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { AgeGate } from './AgeGate';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';

export function MainLayout({ children }: { children: ReactNode }) {
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [isDesktop, setIsDesktop] = useState(true);
  const { setUser } = useAuthStore();

  // Initialize auth from localStorage token
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      
      if (token) {
        try {
          // Verify token and get user info
          const { data } = await api.get('/users/me');
          setUser({
            id: data.id,
            email: data.email,
            role: data.role,
          });
        } catch (error) {
          // Token invalid, clear it
          // Only clear token if 401, keep it for other errors
          const err = error as { response?: { status?: number } };
          if (err.response?.status === 401) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            setUser(null);
          }
        }
      }
    };

    initAuth();
  }, [setUser]);

  useEffect(() => {
    const saved = localStorage.getItem('sidebar-expanded');
    if (saved !== null) {
      setSidebarExpanded(JSON.parse(saved));
    }

    // Check window size
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 1024);
    checkDesktop();

    // Add resize listener
    window.addEventListener('resize', checkDesktop);
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  // Listen to sidebar changes
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('sidebar-expanded');
      if (saved !== null) {
        setSidebarExpanded(JSON.parse(saved));
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    // Also listen to custom event from Sidebar
    window.addEventListener('sidebarToggle', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('sidebarToggle', handleStorageChange);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Age Gate - Shows on first visit */}
      <AgeGate />
      
      <Header />
      <Sidebar />
      <main 
        className="pt-16 transition-all duration-250"
        style={{ 
          marginLeft: isDesktop 
            ? (sidebarExpanded ? 'var(--sidebar-width)' : 'var(--sidebar-collapsed)')
            : '0'
        }}
      >
        {children}
      </main>
    </div>
  );
}
