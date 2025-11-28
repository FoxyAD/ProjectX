'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { 
  Tag, ChevronLeft, ChevronRight, SlidersHorizontal
} from 'lucide-react';
import { VideoCard } from '@/components/VideoCard';
import api from '@/lib/api';

export default function TagPage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [sortBy, setSortBy] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);
  
  // Fetch tag data
  const { data: tag } = useQuery({
    queryKey: ['tag', slug],
    queryFn: async () => {
      const response = await api.get(`/tags/${slug}`);
      return response.data;
    },
  });

  // Fetch videos by tag
  const { data, isLoading } = useQuery({
    queryKey: ['tag-videos', slug, sortBy, currentPage],
    queryFn: async () => {
      // Use tag ID if available, otherwise use slug
      const tagId = tag?.id || slug;
      const response = await api.get(`/search/videos`, {
        params: {
          tagIds: tagId,
          sortBy: sortBy === 'views' ? 'views' : sortBy === 'rating' ? 'rating' : undefined,
          sortOrder: sortBy === 'latest' ? 'DESC' : 'DESC',
          page: currentPage,
          limit: 20
        }
      });
      return response.data;
    },
    enabled: !!tag || !!slug, // Wait for tag data or use slug
  });

  const videos = data?.videos || [];
  const totalPages = data?.totalPages || 1;
  const totalVideos = data?.total || 0;

  // Tag data
  const tagData = {
    name: tag?.name || slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' '),
    description: tag?.description || `Explore all videos tagged with #${slug}`,
    stats: {
      videos: totalVideos,
      views: '2.1M',
      updated: 'Updated daily'
    }
  };

  const renderPagination = () => {
    const pages = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    // Previous button
    pages.push(
      <button
        key="prev"
        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
        disabled={currentPage === 1}
        className="w-10 h-10 flex items-center justify-center bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
    );

    // First page
    if (startPage > 1) {
      pages.push(
        <button
          key={1}
          onClick={() => setCurrentPage(1)}
          className="w-10 h-10 flex items-center justify-center bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-sm font-medium transition-colors hover:bg-[var(--bg-hover)]"
        >
          1
        </button>
      );
      if (startPage > 2) {
        pages.push(<span key="ellipsis1" className="w-10 h-10 flex items-center justify-center text-[var(--text-muted)] text-sm">...</span>);
      }
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => setCurrentPage(i)}
          className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
            currentPage === i
              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-black font-semibold'
              : 'bg-[var(--bg-secondary)] border border-[var(--bg-hover)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          {i}
        </button>
      );
    }

    // Last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(<span key="ellipsis2" className="w-10 h-10 flex items-center justify-center text-[var(--text-muted)] text-sm">...</span>);
      }
      pages.push(
        <button
          key={totalPages}
          onClick={() => setCurrentPage(totalPages)}
          className="w-10 h-10 flex items-center justify-center bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-sm font-medium transition-colors hover:bg-[var(--bg-hover)]"
        >
          {totalPages}
        </button>
      );
    }

    // Next button
    pages.push(
      <button
        key="next"
        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
        disabled={currentPage === totalPages}
        className="w-10 h-10 flex items-center justify-center bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    );

    return pages;
  };

  return (
    <div className="max-w-[1760px] mx-auto px-6">
      {/* Tag Header */}
      <div className="py-8 border-b border-[var(--bg-hover)] mb-6">
        <div className="w-16 h-16 bg-[var(--bg-secondary)] border-2 border-[var(--accent-primary)] rounded-2xl flex items-center justify-center mb-4 shadow-md">
          <Tag className="w-8 h-8 text-[var(--accent-primary)]" />
        </div>
        <h1 className="text-3xl md:text-3xl font-bold mb-2">#{tagData.name}</h1>
        <p className="text-base text-[var(--text-secondary)] max-w-[700px] mb-4">{tagData.description}</p>
        <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)]">
          <span className="flex items-center gap-1.5">
            <Tag className="w-4 h-4" />
            {tagData.stats.videos.toLocaleString()} videos
          </span>
          <span>•</span>
          <span>{tagData.stats.views} total views</span>
          <span>•</span>
          <span>{tagData.stats.updated}</span>
        </div>
      </div>

      {/* Filter & Sort Bar */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 p-4 md:py-4 md:px-5 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl mb-6">
        <span className="text-sm text-[var(--text-secondary)] font-medium">
          Showing {totalVideos.toLocaleString()} videos
        </span>
        
        <div className="flex gap-2 items-center">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full md:w-[200px] h-9 px-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-sm focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
          >
            <option value="latest">Latest</option>
            <option value="views">Most viewed</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>
      </div>

      {/* Video Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 mb-12">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-video bg-[var(--bg-secondary)] rounded-xl animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 bg-[var(--bg-secondary)] rounded animate-pulse w-3/4" />
                <div className="h-3 bg-[var(--bg-secondary)] rounded animate-pulse w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center min-h-[400px]">
          <Tag className="w-20 h-20 text-[var(--text-muted)] mb-6" />
          <h2 className="text-2xl font-bold mb-3">No videos found</h2>
          <p className="text-base text-[var(--text-secondary)] max-w-[500px] mb-8">
            There are no videos with this tag yet. Check back later or explore other tags.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 mb-12">
            {videos.map((video: any) => (
              <VideoCard
                key={video.id}
                {...video}
                creator={video.creator?.username}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 py-8">
              {renderPagination()}
            </div>
          )}
        </>
      )}
    </div>
  );
}
