'use client';
import { useQuery } from '@tanstack/react-query';
import { VideoCard } from '@/components/VideoCard';
import { TrendingUp, Flame, Eye, Clock, Calendar } from 'lucide-react';
import api from '@/lib/api';
import { useState, useMemo } from 'react';

type TimeFilter = 'today' | 'week' | 'month' | 'all';

export default function TrendingPage() {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('week');

  const { data: allVideos = [], isLoading } = useQuery({
    queryKey: ['videos', 'trending'],
    queryFn: async () => {
      const { data } = await api.get('/videos', {
        params: { limit: 100, offset: 0 }
      });
      // Handle paginated response
      return Array.isArray(data) ? data : (data?.videos || []);
    },
  });

  // Filter and sort videos based on time filter
  const videos = useMemo(() => {
    const now = new Date();
    let filtered = [...allVideos];

    // Filter by time
    if (timeFilter !== 'all') {
      const cutoffDate = new Date();
      if (timeFilter === 'today') {
        cutoffDate.setHours(0, 0, 0, 0);
      } else if (timeFilter === 'week') {
        cutoffDate.setDate(cutoffDate.getDate() - 7);
      } else if (timeFilter === 'month') {
        cutoffDate.setMonth(cutoffDate.getMonth() - 1);
      }
      
      filtered = filtered.filter((v: any) => new Date(v.createdAt) >= cutoffDate);
    }

    // Sort by views
    return filtered.sort((a: any, b: any) => (b.viewsCount || 0) - (a.viewsCount || 0));
  }, [allVideos, timeFilter]);

  // Calculate stats
  const totalViews = videos.reduce((sum: number, v: any) => sum + (v.viewsCount || 0), 0);
  const topVideo = videos[0];

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center">
            <Flame className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Trending</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Most popular videos right now
            </p>
          </div>
        </div>
        
        {/* Time Filter */}
        <div className="flex items-center gap-2 bg-[var(--bg-secondary)] rounded-lg p-1">
          {[
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This Week' },
            { value: 'month', label: 'This Month' },
            { value: 'all', label: 'All Time' },
          ].map(f => (
            <button
              key={f.value}
              onClick={() => setTimeFilter(f.value as TimeFilter)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                timeFilter === f.value 
                  ? 'bg-[var(--bg-hover)] text-white' 
                  : 'text-[var(--text-secondary)] hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{videos.length}</p>
              <p className="text-xs text-[var(--text-secondary)]">Trending Videos</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Eye className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalViews.toLocaleString()}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Views</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Flame className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold truncate max-w-[100px]">{topVideo?.viewsCount?.toLocaleString() || 0}</p>
              <p className="text-xs text-[var(--text-secondary)]">#1 Views</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold capitalize">{timeFilter === 'all' ? 'All' : timeFilter}</p>
              <p className="text-xs text-[var(--text-secondary)]">Time Period</p>
            </div>
          </div>
        </div>
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-video bg-[var(--bg-secondary)] rounded-xl mb-3" />
              <div className="h-4 bg-[var(--bg-secondary)] rounded mb-2" />
              <div className="h-3 bg-[var(--bg-secondary)] rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[var(--bg-secondary)] rounded-xl">
          <TrendingUp className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No trending videos</p>
          <p className="text-sm text-[var(--text-secondary)] mt-2">Try a different time period</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {videos.map((video: any, index: number) => (
            <div key={video.id} className="relative">
              {index < 3 && (
                <div className={`absolute -top-2 -left-2 z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  index === 0 ? 'bg-yellow-500 text-black' :
                  index === 1 ? 'bg-gray-400 text-black' :
                  'bg-orange-600 text-white'
                }`}>
                  #{index + 1}
                </div>
              )}
              <VideoCard {...video} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
