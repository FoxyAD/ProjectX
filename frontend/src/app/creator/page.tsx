'use client';

/**
 * Creator Dashboard Page
 * 
 * Overview for content creators with stats and quick actions
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { Upload, Video, MessageSquare, Eye, TrendingUp, Clock, PlayCircle } from 'lucide-react';
import api from '@/lib/api';
import Link from 'next/link';

export default function CreatorDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  // Auth check
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsChecking(false);
      if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
        router.push('/');
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isAuthenticated, user, router]);

  // Fetch user profile to get comments count
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await api.get('/users/me');
      return data;
    },
    enabled: isAuthenticated,
  });

  // Fetch creator stats from backend
  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['creator', 'videos'],
    queryFn: async () => {
      const { data } = await api.get('/videos', { params: { limit: 100 } });
      // Filter by current user
      return data.filter((v: any) => v.uploadedBy === user?.id);
    },
    enabled: isAuthenticated && !!user?.id,
  });

  // Calculate stats from videos
  const stats = {
    totalVideos: videos.length,
    totalViews: videos.reduce((sum: number, v: any) => sum + (v.viewsCount || 0), 0),
    totalComments: profile?.commentsCount || 0,
    processingVideos: videos.filter((v: any) => v.status === 'processing').length,
  };

  // Get recent videos (last 5)
  const recentVideos = videos.slice(0, 5);

  if (isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
    return null;
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Creator Dashboard</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Welcome back, {user?.email?.split('@')[0] || 'Creator'}!
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link
          href="/creator/upload"
          className="group p-6 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl hover:border-[var(--accent-primary)] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[var(--accent-primary)]/10 rounded-xl flex items-center justify-center group-hover:bg-[var(--accent-primary)]/20 transition-colors">
              <Upload className="w-6 h-6 text-[var(--accent-primary)]" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Upload Video</h3>
              <p className="text-xs text-[var(--text-secondary)]">Share new content</p>
            </div>
          </div>
        </Link>

        <Link
          href="/creator/my-videos"
          className="group p-6 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl hover:border-[var(--accent-primary)] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
              <Video className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">My Videos</h3>
              <p className="text-xs text-[var(--text-secondary)]">Manage your content</p>
            </div>
          </div>
        </Link>

        <Link
          href="/creator/analytics"
          className="group p-6 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl hover:border-[var(--accent-primary)] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Analytics</h3>
              <p className="text-xs text-[var(--text-secondary)]">View performance</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-6 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-[var(--text-secondary)]">Total Videos</span>
            <Video className="w-5 h-5 text-[var(--text-secondary)]" />
          </div>
          {isLoading ? (
            <div className="h-8 bg-[var(--bg-hover)] rounded animate-pulse" />
          ) : (
            <div className="text-2xl font-bold">{stats?.totalVideos || 0}</div>
          )}
        </div>

        <div className="p-6 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-[var(--text-secondary)]">Total Views</span>
            <Eye className="w-5 h-5 text-[var(--text-secondary)]" />
          </div>
          {isLoading ? (
            <div className="h-8 bg-[var(--bg-hover)] rounded animate-pulse" />
          ) : (
            <div className="text-2xl font-bold">{stats?.totalViews?.toLocaleString() || 0}</div>
          )}
        </div>

        <div className="p-6 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-[var(--text-secondary)]">Total Comments</span>
            <MessageSquare className="w-5 h-5 text-[var(--text-secondary)]" />
          </div>
          {isLoading ? (
            <div className="h-8 bg-[var(--bg-hover)] rounded animate-pulse" />
          ) : (
            <div className="text-2xl font-bold">{stats?.totalComments || 0}</div>
          )}
        </div>

        <div className="p-6 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-[var(--text-secondary)]">Processing</span>
            <Clock className="w-5 h-5 text-[var(--text-secondary)]" />
          </div>
          {isLoading ? (
            <div className="h-8 bg-[var(--bg-hover)] rounded animate-pulse" />
          ) : (
            <div className="text-2xl font-bold text-yellow-500">{stats?.processingVideos || 0}</div>
          )}
        </div>
      </div>

      {/* Recent Videos */}
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Recent Uploads</h2>
          <Link
            href="/creator/my-videos"
            className="text-sm text-[var(--accent-primary)] hover:text-[var(--accent-hover)] transition-colors"
          >
            View All →
          </Link>
        </div>

        {recentVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Video className="w-16 h-16 text-[var(--text-muted)] mb-4" />
            <p className="text-sm text-[var(--text-secondary)] mb-1">No videos yet</p>
            <p className="text-xs text-[var(--text-muted)] mb-4">Upload your first video to get started</p>
            <Link
              href="/creator/upload"
              className="px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium transition-colors"
            >
              Upload Video
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentVideos.map((video: any) => (
              <div
                key={video.id}
                className="flex items-start gap-4 p-4 bg-[var(--bg-elevated)] rounded-lg border border-[var(--bg-hover)] hover:border-[var(--accent-primary)] transition-colors"
              >
                <div className="relative aspect-video w-40 bg-[var(--bg-hover)] rounded-lg overflow-hidden flex-shrink-0">
                  {video.thumbnailUrl ? (
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <PlayCircle className="w-8 h-8 text-[var(--text-muted)]" />
                    </div>
                  )}
                  <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/80 rounded text-xs">
                    {video.status}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-medium mb-1 line-clamp-2">{video.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] mb-2">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {video.views?.toLocaleString() || 0} views
                    </span>
                    <span>•</span>
                    <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        video.status === 'READY'
                          ? 'bg-green-500/10 text-green-500'
                          : video.status === 'PROCESSING'
                          ? 'bg-yellow-500/10 text-yellow-500'
                          : 'bg-red-500/10 text-red-500'
                      }`}
                    >
                      {video.status}
                    </span>
                    {video.category && (
                      <span className="text-xs text-[var(--text-secondary)]">
                        {video.category.name}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/watch/${video.id}`}
                  className="px-4 py-2 bg-[var(--bg-hover)] hover:bg-[var(--accent-primary)] hover:text-black rounded-lg text-sm font-medium transition-colors"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
