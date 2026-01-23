'use client';
import { ReactNode, useState, useEffect } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { AgeGate } from './AgeGate';
import { ErrorBoundary } from './ErrorBoundary';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';

export function MainLayout({ children }: { children: ReactNode }) {
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [isDesktop, setIsDesktop] = useState(true);
  const { setUser } = useAuthStore();

  // Initialize auth from httpOnly cookie session
  // Tokens are stored in httpOnly cookies per SECURITY_PLAN.md line 8
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Try to get user info - cookies are sent automatically with withCredentials: true
        const { data } = await api.get('/users/me');
        if (data?.id) {
          setUser({
            id: data.id,
            email: data.email,
            role: data.role,
          });
        }
      } catch (error) {
        // Session invalid or no session - user remains logged out
        // Backend will clear cookies if needed
        const err = error as { response?: { status?: number } };
        if (err.response?.status === 401) {
          setUser(null);
        }
      }
    };

    initAuth();
  }, [setUser]);

  useEffect(() => {
    const saved = localStorage.getItem('sidebar-expanded');
    if (saved !== null) {
      try {
        setSidebarExpanded(JSON.parse(saved));
      } catch {
        // Invalid JSON, use default value
        localStorage.removeItem('sidebar-expanded');
      }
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
        try {
          setSidebarExpanded(JSON.parse(saved));
        } catch {
          // Invalid JSON, ignore
        }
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
    <ErrorBoundary>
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
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </main>
      </div>
    </ErrorBoundary>
  );
}
