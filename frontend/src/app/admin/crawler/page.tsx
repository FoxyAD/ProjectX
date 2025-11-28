'use client';

/**
 * Admin Crawler Page
 * 
 * Manage auto-crawler configs
 * Reference: CODING_STANDARDS.md - Page structure
 * Reference: SECURITY_PLAN.md - Admin-only page
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { CrawlerConfigManagement } from '@/components/admin/CrawlerConfigManagement';

export default function AdminCrawlerPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  // Auth check with useEffect to avoid SSR issues
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsChecking(false);
      if (!isAuthenticated || user?.role !== 'ADMIN') {
        router.push('/');
      }
    }, 100);
    
    return () => clearTimeout(timer);
  }, [isAuthenticated, user, router]);

  // Show loading while checking auth
  if (isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[var(--yt-accent)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--yt-text-secondary)]">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authorized
  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Auto-Crawler Management</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Configure automatic video grabbing from external sites
        </p>
      </div>

      <CrawlerConfigManagement />
    </div>
  );
}
