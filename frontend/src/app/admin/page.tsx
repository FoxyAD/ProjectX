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
import { 
  AlertTriangle, CheckCircle, Users, Video, 
  MessageSquare, Clock, Bell
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Link from 'next/link';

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

  // Fetch pending creator applications
  const { data: pendingApps } = useQuery({
    queryKey: ['admin', 'pending-applications'],
    queryFn: async () => {
      const { data } = await api.get('/admin/creator-applications/pending');
      return data;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  // Fetch recent uploads for chart
  const { data: recentUploads } = useQuery({
    queryKey: ['admin', 'recent-uploads'],
    queryFn: async () => {
      const { data } = await api.get('/admin/videos', {
        params: { limit: 10, offset: 0 }
      });
      return data;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  // Don't render if not authenticated/admin
  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  // Get current hour for greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const failedVideos = stats?.failedVideos || 0;
  const pendingApplications = pendingApps?.applications?.length || 0;
  const processingVideos = stats?.processingVideos || 0;
  const hasAlerts = failedVideos > 0 || pendingApplications > 0;

  // Use real stats from backend (total counts, not "today" since we don't track daily yet)
  const todayStats = {
    newUsers: stats?.totalUsers || 0,
    newVideos: stats?.totalVideos || 0,
    newComments: 0, // TODO: Add comments count to backend stats
  };

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header with Welcome */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">
            {getGreeting()}, {user?.email?.split('@')[0] || 'Admin'} 👋
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Here's what's happening with your platform today
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!hasAlerts ? (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-lg">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium text-green-500">All systems operational</span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Alerts Section */}
      {hasAlerts && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {failedVideos > 0 && (
            <Link href="/admin/videos-transcoding?status=failed" className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl hover:bg-red-500/20 transition-colors">
              <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="font-semibold text-red-500">{failedVideos} Failed Video{failedVideos > 1 ? 's' : ''}</p>
                <p className="text-xs text-red-400">Needs attention</p>
              </div>
            </Link>
          )}
          {pendingApplications > 0 && (
            <Link href="/admin/creator-applications" className="flex items-center gap-3 p-4 bg-orange-500/10 border border-orange-500/30 rounded-xl hover:bg-orange-500/20 transition-colors">
              <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <p className="font-semibold text-orange-500">{pendingApplications} Pending Application{pendingApplications > 1 ? 's' : ''}</p>
                <p className="text-xs text-orange-400">Review required</p>
              </div>
            </Link>
          )}
          {processingVideos > 0 && (
            <Link href="/admin/videos-transcoding?status=processing" className="flex items-center gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl hover:bg-yellow-500/20 transition-colors">
              <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-500" />
              </div>
              <div>
                <p className="font-semibold text-yellow-500">{processingVideos} Processing</p>
                <p className="text-xs text-yellow-400">In progress</p>
              </div>
            </Link>
          )}
        </div>
      )}

      {/* Today's Quick Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{todayStats.newUsers}</p>
                <p className="text-xs text-[var(--text-secondary)]">Total Users</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Video className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{todayStats.newVideos}</p>
                <p className="text-xs text-[var(--text-secondary)]">Total Videos</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{todayStats.newComments}</p>
                <p className="text-xs text-[var(--text-secondary)]">Total Comments</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Stats */}
      <DashboardStats stats={stats} isLoading={statsLoading} />

      {/* Quick Actions */}
      <div className="mb-6">
        <QuickActions />
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <RecentActivity />

        {/* Recent Uploads */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Video className="w-5 h-5 text-[var(--accent-primary)]" />
              Recent Uploads
            </h2>
            <Link href="/admin/videos" className="text-xs text-[var(--accent-primary)] hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {recentUploads?.videos?.slice(0, 5).map((video: any) => (
              <div key={video.id} className="flex items-center gap-3 p-3 bg-[var(--bg-primary)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors">
                <div className="w-16 h-10 bg-[var(--bg-hover)] rounded flex items-center justify-center flex-shrink-0">
                  <Video className="w-4 h-4 text-[var(--text-muted)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{video.title}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {video.uploaderUsername} • {new Date(video.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                  video.status === 'ready' ? 'bg-green-500/10 text-green-500' :
                  video.status === 'processing' ? 'bg-yellow-500/10 text-yellow-500' :
                  'bg-red-500/10 text-red-500'
                }`}>
                  {video.status}
                </span>
              </div>
            )) || (
              <p className="text-sm text-[var(--text-secondary)] text-center py-4">No recent uploads</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
