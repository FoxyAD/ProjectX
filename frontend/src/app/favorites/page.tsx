'use client';
import { useQuery } from '@tanstack/react-query';
import { VideoCard } from '@/components/VideoCard';
import { Heart } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function FavoritesPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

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

  const videos = data?.items || [];

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="px-6 py-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 bg-[rgba(34,211,238,0.1)] rounded-xl flex items-center justify-center">
          <Heart className="w-6 h-6 text-[var(--accent-primary)] fill-[var(--accent-primary)]" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Favorites</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {videos.length} video{videos.length !== 1 ? 's' : ''} saved
          </p>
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
        <div className="text-center py-20">
          <Heart className="w-16 h-16 mx-auto mb-4 text-[var(--text-muted)]" />
          <p className="text-base text-[var(--text-secondary)]">No favorites yet</p>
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
