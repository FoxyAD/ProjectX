'use client';
import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { BarChart3, Eye, ThumbsUp, MessageSquare, Video, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export default function AnalyticsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
    return null;
  }

  // Fetch analytics from backend
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['creator-analytics'],
    queryFn: async () => {
      const { data } = await api.get('/users/me/analytics');
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="px-6 py-6 max-w-[1760px] mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">Loading analytics...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Analytics</h1>
        <p className="text-sm text-[var(--text-secondary)]">Track your video performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-[var(--bg-secondary)] p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <Video className="w-5 h-5 text-[var(--accent-primary)]" />
            <span className="text-sm text-[var(--text-secondary)]">Total Videos</span>
          </div>
          <div className="text-3xl font-bold">{analytics?.totalVideos || 0}</div>
        </div>
        <div className="bg-[var(--bg-secondary)] p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <Eye className="w-5 h-5 text-[var(--accent-primary)]" />
            <span className="text-sm text-[var(--text-secondary)]">Total Views</span>
          </div>
          <div className="text-3xl font-bold">{analytics?.totalViews?.toLocaleString() || 0}</div>
        </div>
        <div className="bg-[var(--bg-secondary)] p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <ThumbsUp className="w-5 h-5 text-[var(--accent-primary)]" />
            <span className="text-sm text-[var(--text-secondary)]">Total Likes</span>
          </div>
          <div className="text-3xl font-bold">{analytics?.totalLikes || 0}</div>
        </div>
        <div className="bg-[var(--bg-secondary)] p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <MessageSquare className="w-5 h-5 text-[var(--accent-primary)]" />
            <span className="text-sm text-[var(--text-secondary)]">Total Comments</span>
          </div>
          <div className="text-3xl font-bold">{analytics?.totalComments || 0}</div>
        </div>
      </div>

      {/* Top Videos */}
      <div className="bg-[var(--bg-secondary)] rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Top Performing Videos
        </h2>
        <div className="space-y-3">
          {analytics?.topVideos && analytics.topVideos.length > 0 ? (
            analytics.topVideos.map((video: any, index: number) => (
              <div key={video.id} className="flex items-center gap-4 p-3 bg-[var(--bg-primary)] rounded-lg">
                <div className="text-2xl font-bold text-[var(--text-muted)] w-8">#{index + 1}</div>
                <div className="flex-1">
                  <div className="font-medium">{video.title}</div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    {video.views.toLocaleString()} views • {video.likes} likes
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-[var(--text-secondary)] text-center py-4">No videos yet</p>
          )}
        </div>
      </div>

      {/* Views Over Time */}
      {analytics?.viewsOverTime && analytics.viewsOverTime.length > 0 && (
        <div className="bg-[var(--bg-secondary)] rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Views Over Time (Last 30 Days)
          </h2>
          <div className="text-sm text-[var(--text-secondary)] space-y-2">
            {analytics.viewsOverTime.map((day: any) => (
              <div key={day.date} className="flex justify-between items-center">
                <span>{new Date(day.date).toLocaleDateString()}</span>
                <span className="font-medium">{day.views} views</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
