'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VideoCard } from '@/components/VideoCard';
import { Heart, Trash2, Calendar, Clock, SortAsc, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';

type SortType = 'newest' | 'oldest' | 'title';

export default function FavoritesPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [sortBy, setSortBy] = useState<SortType>('newest');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: async () => {
      const { data } = await api.get('/users/me/favorites');
      return data;
    },
    enabled: isAuthenticated,
  });

  const clearAllMutation = useMutation({
    mutationFn: async () => {
      // Remove all favorites one by one
      const videos = data?.items || [];
      for (const video of videos) {
        await api.delete(`/videos/${video.id}/favorite`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      showToast.success('All favorites cleared');
    },
    onError: () => {
      showToast.error('Failed to clear favorites');
    },
  });

  const handleClearAll = async () => {
    const confirmed = await confirm({
      title: 'Clear All Favorites',
      message: 'Are you sure you want to remove all favorites? This cannot be undone.',
      confirmText: 'Clear All',
      variant: 'danger',
    });
    if (confirmed) {
      clearAllMutation.mutate();
    }
  };

  const videos = data?.items || [];
  
  // Sort videos
  const sortedVideos = [...videos].sort((a: any, b: any) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else if (sortBy === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    } else {
      return a.title.localeCompare(b.title);
    }
  });

  // Calculate stats
  const totalDuration = videos.reduce((sum: number, v: any) => sum + (v.duration || 0), 0);
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  const recentlyAdded = videos.filter((v: any) => {
    const addedDate = new Date(v.favoritedAt || v.createdAt);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return addedDate >= weekAgo;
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
            <Heart className="w-6 h-6 text-[var(--accent-primary)] fill-[var(--accent-primary)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Favorites</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Your saved videos collection
            </p>
          </div>
        </div>
        {videos.length > 0 && (
          <button
            onClick={handleClearAll}
            disabled={clearAllMutation.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors text-sm disabled:opacity-50"
          >
            {clearAllMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            Clear All
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <Heart className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{videos.length}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Saved</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{recentlyAdded}</p>
              <p className="text-xs text-[var(--text-secondary)]">This Week</p>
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
              <p className="text-xs text-[var(--text-secondary)]">Total Duration</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <SortAsc className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortType)}
                className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title">By Title</option>
              </select>
              <p className="text-xs text-[var(--text-secondary)]">Sort By</p>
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
          <Heart className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No favorites yet</p>
          <p className="text-sm text-[var(--text-secondary)] mt-2">Videos you favorite will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {sortedVideos.map((video: any) => (
            <VideoCard 
              key={video.id} 
              {...video}
            />
          ))}
        </div>
      )}
    </div>
  );
}
