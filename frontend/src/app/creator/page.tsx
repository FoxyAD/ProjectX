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
import { 
  Upload, Video, MessageSquare, Eye, TrendingUp, Clock, PlayCircle,
  ThumbsUp, Users, Settings, CheckCircle, AlertTriangle, Loader2,
  Lightbulb, ArrowUpRight, ArrowDownRight, Heart
} from 'lucide-react';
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
    totalLikes: videos.reduce((sum: number, v: any) => sum + (v.likesCount || 0), 0),
    totalComments: profile?.commentsCount || 0,
    processingVideos: videos.filter((v: any) => v.status === 'PROCESSING').length,
    readyVideos: videos.filter((v: any) => v.status === 'READY').length,
    failedVideos: videos.filter((v: any) => v.status === 'FAILED').length,
    subscribers: profile?.subscribersCount || 0,
  };

  // Get recent videos (last 5)
  const recentVideos = videos.slice(0, 5);

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Creator tips
  const tips = [
    'Upload consistently to grow your audience',
    'Engage with comments to build community',
    'Use descriptive titles and tags for better discovery',
    'Quality thumbnails increase click-through rates',
  ];
  const randomTip = tips[Math.floor(Math.random() * tips.length)];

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
      {/* Header with Welcome & Video Status */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">
            {getGreeting()}, {user?.email?.split('@')[0] || 'Creator'} 👋
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Here's how your content is performing
          </p>
        </div>
        {/* Video Status Summary */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 border border-green-500/30 rounded-lg">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span className="text-sm font-medium text-green-500">{stats.readyVideos} Ready</span>
          </div>
          {stats.processingVideos > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <Loader2 className="w-4 h-4 text-yellow-500 animate-spin" />
              <span className="text-sm font-medium text-yellow-500">{stats.processingVideos} Processing</span>
            </div>
          )}
          {stats.failedVideos > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <span className="text-sm font-medium text-red-500">{stats.failedVideos} Failed</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions - Extended */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <Link
          href="/creator/upload"
          className="flex flex-col items-center gap-2 p-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-center border border-transparent hover:border-[var(--accent-primary)]"
        >
          <div className="w-10 h-10 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
            <Upload className="w-5 h-5 text-[var(--accent-primary)]" />
          </div>
          <div>
            <h3 className="text-xs font-semibold">Upload</h3>
            <p className="text-[10px] text-[var(--text-secondary)]">New video</p>
          </div>
        </Link>

        <Link
          href="/creator/my-videos"
          className="flex flex-col items-center gap-2 p-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-center border border-transparent hover:border-[var(--accent-primary)]"
        >
          <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
            <Video className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <h3 className="text-xs font-semibold">My Videos</h3>
            <p className="text-[10px] text-[var(--text-secondary)]">Manage content</p>
          </div>
        </Link>

        <Link
          href="/creator/analytics"
          className="flex flex-col items-center gap-2 p-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-center border border-transparent hover:border-[var(--accent-primary)]"
        >
          <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <h3 className="text-xs font-semibold">Analytics</h3>
            <p className="text-[10px] text-[var(--text-secondary)]">Performance</p>
          </div>
        </Link>

        <Link
          href="/creator/comments"
          className="flex flex-col items-center gap-2 p-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-center border border-transparent hover:border-[var(--accent-primary)]"
        >
          <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-purple-500" />
          </div>
          <div>
            <h3 className="text-xs font-semibold">Comments</h3>
            <p className="text-[10px] text-[var(--text-secondary)]">Engage fans</p>
          </div>
        </Link>

        <Link
          href="/profile"
          className="flex flex-col items-center gap-2 p-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-center border border-transparent hover:border-[var(--accent-primary)]"
        >
          <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <h3 className="text-xs font-semibold">Profile</h3>
            <p className="text-[10px] text-[var(--text-secondary)]">Public page</p>
          </div>
        </Link>

        <Link
          href="/settings"
          className="flex flex-col items-center gap-2 p-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-center border border-transparent hover:border-[var(--accent-primary)]"
        >
          <div className="w-10 h-10 bg-gray-500/10 rounded-lg flex items-center justify-center">
            <Settings className="w-5 h-5 text-gray-400" />
          </div>
          <div>
            <h3 className="text-xs font-semibold">Settings</h3>
            <p className="text-[10px] text-[var(--text-secondary)]">Preferences</p>
          </div>
        </Link>
      </div>

      {/* Stats Cards - Enhanced */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <Video className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <span className="text-[10px] font-medium text-[var(--accent-primary)]">Videos</span>
          </div>
          <h3 className="text-xl font-bold mb-0.5">
            {isLoading ? '...' : stats.totalVideos.toLocaleString()}
          </h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Total Videos</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Eye className="w-4 h-4 text-blue-500" />
            </div>
            <span className="text-[10px] font-medium text-blue-500">Views</span>
          </div>
          <h3 className="text-xl font-bold mb-0.5">
            {isLoading ? '...' : stats.totalViews.toLocaleString()}
          </h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Total Views</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-pink-500/10 rounded-lg flex items-center justify-center">
              <Heart className="w-4 h-4 text-pink-500" />
            </div>
            <span className="text-[10px] font-medium text-pink-500">Likes</span>
          </div>
          <h3 className="text-xl font-bold mb-0.5">
            {isLoading ? '...' : stats.totalLikes.toLocaleString()}
          </h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Total Likes</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-purple-500" />
            </div>
            <span className="text-[10px] font-medium text-purple-500">Comments</span>
          </div>
          <h3 className="text-xl font-bold mb-0.5">
            {isLoading ? '...' : stats.totalComments.toLocaleString()}
          </h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Total Comments</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-orange-500" />
            </div>
            <span className="text-[10px] font-medium text-orange-500">Fans</span>
          </div>
          <h3 className="text-xl font-bold mb-0.5">
            {isLoading ? '...' : stats.subscribers.toLocaleString()}
          </h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Subscribers</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
            <span className="text-[10px] font-medium text-green-500">Avg</span>
          </div>
          <h3 className="text-xl font-bold mb-0.5">
            {isLoading ? '...' : stats.totalVideos > 0 ? Math.round(stats.totalViews / stats.totalVideos).toLocaleString() : 0}
          </h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Views/Video</p>
        </div>
      </div>

      {/* Tips Card */}
      <div className="bg-gradient-to-r from-[var(--accent-primary)]/10 to-[var(--accent-primary)]/5 border border-[var(--accent-primary)]/30 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[var(--accent-primary)]/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-5 h-5 text-[var(--accent-primary)]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--accent-primary)] mb-0.5">Creator Tip</h3>
            <p className="text-sm text-[var(--text-secondary)]">{randomTip}</p>
          </div>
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
