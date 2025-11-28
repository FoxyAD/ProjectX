/**
 * Admin Dashboard Page
 * 
 * Main admin control panel with stats, quick actions, and recent activity.
 * Protected route - requires ADMIN role per SECURITY_PLAN.md.
 * 
 * Features:
 * - Real-time dashboard statistics
 * - Quick action buttons (approve videos, manage users)
 * - Recent activity feed
 * - Role-based access control (ADMIN only)
 * - Auto-redirect non-admin users
 * 
 * Route: /admin
 * Protected: Yes (ADMIN role required)
 * 
 * @example
 * ```
 * URL: /admin
 * Access: Admin users only
 * ```
 */

'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { useAdminData } from '@/hooks/useAdminData';
import { DashboardStats } from '@/components/admin/DashboardStats';
import { QuickActions } from '@/components/admin/QuickActions';
import { RecentActivity } from '@/components/admin/RecentActivity';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  // 🔒 SECURITY: Redirect non-admin users
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  const {
    stats,
    statsLoading,
  } = useAdminData(isAuthenticated && user?.role === 'ADMIN');

  // Don't render if not authenticated/admin
  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          System overview and statistics
        </p>
      </div>

      {/* Dashboard Stats */}
      <DashboardStats stats={stats} isLoading={statsLoading} />

      {/* Quick Actions */}
      <div className="mb-8">
        <QuickActions />
      </div>

      {/* Recent Activity */}
      <RecentActivity />
    </div>
  );
}
