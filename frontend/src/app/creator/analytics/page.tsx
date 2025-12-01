'use client';
import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { 
  BarChart3, Eye, ThumbsUp, MessageSquare, Video, TrendingUp,
  Users, Clock, ArrowUpRight, ArrowDownRight, Calendar, Heart,
  PlayCircle
} from 'lucide-react';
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

  // Calculate engagement rate
  const engagementRate = analytics?.totalViews > 0 
    ? (((analytics?.totalLikes || 0) + (analytics?.totalComments || 0)) / analytics.totalViews * 100).toFixed(2)
    : '0.00';

  // Get max views for chart scaling
  const maxViews = analytics?.viewsOverTime?.length > 0 
    ? Math.max(...analytics.viewsOverTime.map((d: any) => d.views))
    : 0;

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Analytics</h1>
        <p className="text-sm text-[var(--text-secondary)]">Track your content performance</p>
      </div>

      {/* Stats Grid - Enhanced */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <Video className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
          </div>
          <h3 className="text-xl font-bold mb-0.5">{analytics?.totalVideos || 0}</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Total Videos</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Eye className="w-4 h-4 text-blue-500" />
            </div>
          </div>
          <h3 className="text-xl font-bold mb-0.5">{(analytics?.totalViews || 0).toLocaleString()}</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Total Views</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-pink-500/10 rounded-lg flex items-center justify-center">
              <Heart className="w-4 h-4 text-pink-500" />
            </div>
          </div>
          <h3 className="text-xl font-bold mb-0.5">{(analytics?.totalLikes || 0).toLocaleString()}</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Total Likes</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-purple-500" />
            </div>
          </div>
          <h3 className="text-xl font-bold mb-0.5">{(analytics?.totalComments || 0).toLocaleString()}</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Comments</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-orange-500" />
            </div>
          </div>
          <h3 className="text-xl font-bold mb-0.5">{(analytics?.subscribers || 0).toLocaleString()}</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Subscribers</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
          </div>
          <h3 className="text-xl font-bold mb-0.5">{engagementRate}%</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Engagement</p>
        </div>
      </div>

      {/* Views Chart */}
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[var(--accent-primary)]" />
            Views Over Time
          </h2>
          <span className="text-xs text-[var(--text-secondary)]">Last 7 days</span>
        </div>
        
        {analytics?.viewsOverTime && analytics.viewsOverTime.length > 0 ? (
          <div className="space-y-3">
            {analytics.viewsOverTime.slice(-7).map((day: any, index: number) => (
              <div key={day.date} className="flex items-center gap-4">
                <span className="text-xs text-[var(--text-secondary)] w-20">
                  {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
                <div className="flex-1 h-6 bg-[var(--bg-primary)] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-hover)] rounded-full transition-all duration-500"
                    style={{ width: maxViews > 0 ? `${(day.views / maxViews) * 100}%` : '0%' }}
                  />
                </div>
                <span className="text-xs font-medium w-16 text-right">{day.views.toLocaleString()}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BarChart3 className="w-12 h-12 text-[var(--text-muted)] mb-3" />
            <p className="text-sm text-[var(--text-secondary)]">No view data available yet</p>
          </div>
        )}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Videos */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Top Performing Videos
          </h2>
          <div className="space-y-3">
            {analytics?.topVideos && analytics.topVideos.length > 0 ? (
              analytics.topVideos.slice(0, 5).map((video: any, index: number) => (
                <div key={video.id} className="flex items-center gap-3 p-3 bg-[var(--bg-primary)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    index === 0 ? 'bg-yellow-500/20 text-yellow-500' :
                    index === 1 ? 'bg-gray-400/20 text-gray-400' :
                    index === 2 ? 'bg-orange-600/20 text-orange-600' :
                    'bg-[var(--bg-hover)] text-[var(--text-muted)]'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm line-clamp-1">{video.title}</p>
                    <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {video.views?.toLocaleString() || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-3 h-3" />
                        {video.likes || 0}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <PlayCircle className="w-10 h-10 text-[var(--text-muted)] mb-2" />
                <p className="text-sm text-[var(--text-secondary)]">No videos yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            Performance Summary
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-[var(--bg-primary)] rounded-lg">
              <span className="text-sm text-[var(--text-secondary)]">Avg. Views per Video</span>
              <span className="font-semibold">
                {analytics?.totalVideos > 0 
                  ? Math.round((analytics?.totalViews || 0) / analytics.totalVideos).toLocaleString()
                  : 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[var(--bg-primary)] rounded-lg">
              <span className="text-sm text-[var(--text-secondary)]">Avg. Likes per Video</span>
              <span className="font-semibold">
                {analytics?.totalVideos > 0 
                  ? Math.round((analytics?.totalLikes || 0) / analytics.totalVideos).toLocaleString()
                  : 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[var(--bg-primary)] rounded-lg">
              <span className="text-sm text-[var(--text-secondary)]">Like/View Ratio</span>
              <span className="font-semibold">
                {analytics?.totalViews > 0 
                  ? ((analytics?.totalLikes || 0) / analytics.totalViews * 100).toFixed(1)
                  : 0}%
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[var(--bg-primary)] rounded-lg">
              <span className="text-sm text-[var(--text-secondary)]">Comment/View Ratio</span>
              <span className="font-semibold">
                {analytics?.totalViews > 0 
                  ? ((analytics?.totalComments || 0) / analytics.totalViews * 100).toFixed(2)
                  : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
