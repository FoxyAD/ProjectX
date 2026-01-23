'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { 
  Film, ChevronLeft, ChevronRight, SlidersHorizontal, X
} from 'lucide-react';
import { VideoCard } from '@/components/VideoCard';
import api from '@/lib/api';

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilterModal, setShowFilterModal] = useState(false);
  
  // Fetch category data
  const { data: category } = useQuery({
    queryKey: ['category', slug],
    queryFn: async () => {
      const response = await api.get(`/categories/${slug}`);
      return response.data;
    },
  });

  // Fetch videos
  const { data, isLoading } = useQuery({
    queryKey: ['category-videos', slug, selectedTags, sortBy, currentPage],
    queryFn: async () => {
      const response = await api.get(`/videos`, {
        params: {
          category: slug,
          tags: selectedTags.join(','),
          sort: sortBy,
          page: currentPage,
          limit: 20
        }
      });
      return response.data;
    },
  });

  const videos = data?.videos || [];
  const totalPages = data?.totalPages || 1;
  const totalVideos = data?.total || 0;

  // Category display data from API
  const categoryData = {
    name: category?.name || slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' '),
    description: category?.description || `Browse ${slug.replace(/-/g, ' ')} videos`,
    icon: Film,
    stats: {
      videos: totalVideos,
      views: category?.totalViews ? `${(category.totalViews / 1000000).toFixed(1)}M` : null,
      updated: category?.updatedAt ? `Updated ${new Date(category.updatedAt).toLocaleDateString()}` : null
    }
  };

  const tags = category?.tags || ['All', 'Popular', 'Recent', 'Trending', 'Top Rated'];

  const toggleTag = (tag: string) => {
    if (tag === 'All') {
      setSelectedTags([]);
    } else {
      setSelectedTags(prev =>
        prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
      );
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

  const Icon = categoryData.icon;

  return (
    <div className="max-w-[1760px] mx-auto px-6">
      {/* Category Header */}
      <div className="py-8 border-b border-[var(--bg-hover)] mb-6">
        <div className="w-16 h-16 bg-[var(--bg-secondary)] border-2 border-[var(--accent-primary)] rounded-2xl flex items-center justify-center mb-4 shadow-md">
          <Icon className="w-8 h-8 text-[var(--accent-primary)]" />
        </div>
        <h1 className="text-3xl md:text-3xl font-bold mb-2">{categoryData.name}</h1>
        <p className="text-base text-[var(--text-secondary)] max-w-[700px] mb-4">{categoryData.description}</p>
        <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)]">
          <span className="flex items-center gap-1.5">
            <Film className="w-4 h-4" />
            {categoryData.stats.videos.toLocaleString()} videos
          </span>
          {categoryData.stats.views && (
            <>
              <span>•</span>
              <span>{categoryData.stats.views} total views</span>
            </>
          )}
          {categoryData.stats.updated && (
            <>
              <span>•</span>
              <span>{categoryData.stats.updated}</span>
            </>
          )}
        </div>
      </div>

      {/* Tags */}
      <div className="mb-6 overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 pb-1">
          {tags.map((tag: string) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`inline-flex items-center h-9 px-4 rounded-2xl text-sm font-medium whitespace-nowrap transition-all ${
                (tag === 'All' && selectedTags.length === 0) || selectedTags.includes(tag)
                  ? 'bg-[rgba(34,211,238,0.1)] border border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold'
                  : 'bg-[var(--bg-secondary)] border border-[var(--bg-hover)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Filter & Sort Bar */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 p-4 md:py-4 md:px-5 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl mb-6">
        <span className="text-sm text-[var(--text-secondary)] font-medium">
          Showing {totalVideos.toLocaleString()} videos
        </span>
        
        <div className="flex gap-2 items-center">
          <button
            onClick={() => setShowFilterModal(true)}
            className="md:hidden h-9 px-4 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors hover:bg-[var(--bg-hover)]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full md:w-[200px] h-9 px-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-sm focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
          >
            <option value="latest">Latest</option>
            <option value="views">Most viewed</option>
            <option value="rating">Highest rated</option>
            <option value="duration_asc">Duration (shortest)</option>
            <option value="duration_desc">Duration (longest)</option>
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
          <Film className="w-20 h-20 text-[var(--text-muted)] mb-6" />
          <h2 className="text-2xl font-bold mb-3">No videos found</h2>
          <p className="text-base text-[var(--text-secondary)] max-w-[500px] mb-8">
            There are no videos in this category yet. Check back later or explore other categories.
          </p>
          <button
            onClick={() => setSelectedTags([])}
            className="h-12 px-8 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black text-base font-semibold rounded-lg transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 mb-12">
            {videos.map((video: any) => (
              <VideoCard 
                key={video.id} 
                {...video}
                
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
