/**
 * Home Page
 * 
 * Main landing page with video grid and category filters.
 * YouTube-inspired design with infinite scroll support.
 * 
 * Features:
 * - Category filter tabs (All, New, Top, Popular)
 * - Video grid with thumbnails
 * - Loading skeletons
 * - Empty state handling
 * - Real-time video fetching
 * 
 * Route: /
 * Public: Yes
 * 
 * @example
 * ```
 * URL: /
 * Access: Public
 * ```
 */

'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { VideoCard } from '@/components/VideoCard';
import { VideoGridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Video as VideoIcon } from 'lucide-react';
import api from '@/lib/api';
import type { Video } from '@/types/video';

export default function HomePage() {
  const [activeFilter, setActiveFilter] = useState('All');

  // Map filters to API parameters
  const getFilterParams = () => {
    const params: any = { limit: 50, offset: 0 };

    switch (activeFilter) {
      case 'New':
        params.sortBy = 'date';
        params.sortOrder = 'DESC';
        break;
      case 'Trending':
      case 'Popular':
        params.sortBy = 'views';
        params.sortOrder = 'DESC';
        break;
      case 'HD':
        params.resolution = '720p'; // HD or higher
        break;
      case '4K':
        params.resolution = '4K';
        break;
      // Amateur/Professional would use categoryId when available
      case 'All':
      default:
        params.sortBy = 'date';
        params.sortOrder = 'DESC';
        break;
    }

    return params;
  };

  // Real API call with filtering
  const { data: videos = [], isLoading } = useQuery<Video[]>({
    queryKey: ['videos', 'homepage', activeFilter],
    queryFn: async () => {
      const params = getFilterParams();
      const { data } = await api.get<Video[]>('/videos', { params });
      return data;
    },
  });

  const filters = ['All', 'New', 'Popular', 'HD', '4K'];

  return (
    <div className="px-6 py-6">
      {/* Quick Filters */}
      <div className="mb-6 overflow-x-auto pb-2">
        <div className="flex gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeFilter === filter
                  ? 'bg-[var(--accent-primary)] text-black border border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-transparent hover:bg-[var(--bg-hover)]'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Filtered Results */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">{activeFilter === 'All' ? 'All Videos' : `${activeFilter} Videos`}</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {videos.length} videos found
            </p>
          </div>
        </div>
        
        {isLoading ? (
          <VideoGridSkeleton count={20} />
        ) : videos.length === 0 ? (
          <EmptyState
            icon={VideoIcon}
            title="No videos found"
            description="Try selecting a different filter or check back later for new content"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {videos.map((video) => (
              <VideoCard 
                key={video.id} 
                {...video} 
                creator={video.creator?.username}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
