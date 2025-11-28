'use client';
import { useQuery } from '@tanstack/react-query';
import { VideoCard } from '@/components/VideoCard';
import { TrendingUp } from 'lucide-react';
import api from '@/lib/api';

export default function TrendingPage() {
  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['videos', 'trending'],
    queryFn: async () => {
      const { data } = await api.get('/videos', {
        params: { limit: 40, offset: 0 }
      });
      // Client-side sort by views (most viewed first)
      return (data || []).sort((a: any, b: any) => (b.viewsCount || 0) - (a.viewsCount || 0));
    },
  });

  return (
    <div className="px-6 py-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 bg-[rgba(34,211,238,0.1)] rounded-xl flex items-center justify-center">
          <TrendingUp className="w-6 h-6 text-[var(--accent-primary)]" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Trending Videos</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Most popular videos right now
          </p>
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
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {videos.map((video: any) => (
            <VideoCard
              key={video.id}
              {...video}
              creator={video.creator?.username}
            />
          ))}
        </div>
      )}
    </div>
  );
}
