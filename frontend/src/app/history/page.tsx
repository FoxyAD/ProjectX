'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VideoCard } from '@/components/VideoCard';
import { Clock, Trash2, Calendar, Eye, Search, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';

export default function HistoryPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['history'],
    queryFn: async () => {
      const { data } = await api.get('/users/me/history');
      return data;
    },
    enabled: isAuthenticated,
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      await api.delete('/users/me/history');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      showToast.success('Watch history cleared');
    },
    onError: () => {
      showToast.error('Failed to clear history');
    },
  });

  const handleClearHistory = async () => {
    const confirmed = await confirm({
      title: 'Clear Watch History',
      message: 'Are you sure you want to clear your watch history? This cannot be undone.',
      confirmText: 'Clear History',
      variant: 'danger',
    });
    if (confirmed) {
      clearHistoryMutation.mutate();
    }
  };

  const videos = data?.items || [];

  // Filter videos by search
  const filteredVideos = useMemo(() => {
    if (!searchQuery) return videos;
    return videos.filter((v: any) => 
      v.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.uploaderUsername?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [videos, searchQuery]);

  // Group videos by date
  const groupedVideos = useMemo(() => {
    const groups: Record<string, any[]> = {};
    
    filteredVideos.forEach((video: any) => {
      const watchedAt = new Date(video.watchedAt || video.createdAt);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      let dateKey: string;
      if (watchedAt.toDateString() === today.toDateString()) {
        dateKey = 'Today';
      } else if (watchedAt.toDateString() === yesterday.toDateString()) {
        dateKey = 'Yesterday';
      } else {
        dateKey = watchedAt.toLocaleDateString('en-US', { 
          weekday: 'long', 
          month: 'long', 
          day: 'numeric' 
        });
      }
      
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(video);
    });
    
    return groups;
  }, [filteredVideos]);

  // Calculate stats
  const totalDuration = videos.reduce((sum: number, v: any) => sum + (v.duration || 0), 0);
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  const todayCount = videos.filter((v: any) => {
    const watchedAt = new Date(v.watchedAt || v.createdAt);
    return watchedAt.toDateString() === new Date().toDateString();
  }).length;

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[var(--accent-primary)]/10 rounded-xl flex items-center justify-center">
            <Clock className="w-6 h-6 text-[var(--accent-primary)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Watch History</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Your recently watched videos
            </p>
          </div>
        </div>
        {videos.length > 0 && (
          <button
            onClick={handleClearHistory}
            disabled={clearHistoryMutation.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors text-sm disabled:opacity-50"
          >
            {clearHistoryMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            Clear History
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <Eye className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{videos.length}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Watched</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{todayCount}</p>
              <p className="text-xs text-[var(--text-secondary)]">Today</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatDuration(totalDuration)}</p>
              <p className="text-xs text-[var(--text-secondary)]">Watch Time</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Search className="w-5 h-5 text-purple-500" />
            </div>
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search history..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none"
              />
              <p className="text-xs text-[var(--text-secondary)]">Search</p>
            </div>
          </div>
        </div>
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-video bg-[var(--bg-secondary)] rounded-xl mb-3" />
              <div className="h-4 bg-[var(--bg-secondary)] rounded mb-2" />
              <div className="h-3 bg-[var(--bg-secondary)] rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[var(--bg-secondary)] rounded-xl">
          <Clock className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No watch history yet</p>
          <p className="text-sm text-[var(--text-secondary)] mt-2">Videos you watch will appear here</p>
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[var(--bg-secondary)] rounded-xl">
          <Search className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No results found</p>
          <p className="text-sm text-[var(--text-secondary)] mt-2">Try a different search term</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedVideos).map(([date, dateVideos]) => (
            <div key={date}>
              <h2 className="text-lg font-semibold mb-4 text-[var(--text-secondary)]">{date}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                {dateVideos.map((video: any) => (
                  <VideoCard 
                    key={video.id} 
                    {...video}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
