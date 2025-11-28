'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Search, SlidersHorizontal, X, ChevronDown, Loader2,
  SearchX, Filter
} from 'lucide-react';
import { VideoCard } from '@/components/VideoCard';
import api from '@/lib/api';

type FilterType = 'duration' | 'uploadDate' | 'category' | 'quality';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  
  // Filter state
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({});
  const [openFilter, setOpenFilter] = useState<FilterType | null>(null);
  const [sortBy, setSortBy] = useState('relevance');
  
  // Fetch results
  const { data, isLoading, error } = useQuery({
    queryKey: ['search', query, activeFilters, sortBy],
    queryFn: async () => {
      const response = await api.get('/search', {
        params: { q: query, ...activeFilters, sort: sortBy }
      });
      return response.data;
    },
    enabled: !!query,
  });

  const results = data?.videos || [];
  const totalCount = data?.total || 0;

  // Filter options
  const filterOptions = {
    duration: [
      { value: 'short', label: 'Under 4 minutes' },
      { value: 'medium', label: '4-20 minutes' },
      { value: 'long', label: 'Over 20 minutes' }
    ],
    uploadDate: [
      { value: 'hour', label: 'Last hour' },
      { value: 'today', label: 'Today' },
      { value: 'week', label: 'This week' },
      { value: 'month', label: 'This month' },
      { value: 'year', label: 'This year' }
    ],
    category: [
      { value: 'educational', label: 'Educational' },
      { value: 'entertainment', label: 'Entertainment' },
      { value: 'gaming', label: 'Gaming' },
      { value: 'music', label: 'Music' },
      { value: 'sports', label: 'Sports' },
      { value: 'technology', label: 'Technology' },
      { value: 'vlog', label: 'Vlog' },
      { value: 'other', label: 'Other' }
    ],
    quality: [
      { value: '4k', label: '4K' },
      { value: '1080p', label: 'HD (1080p)' },
      { value: '720p', label: 'HD (720p)' },
      { value: '480p', label: 'SD (480p)' }
    ]
  };

  // Toggle filter
  const toggleFilter = (type: FilterType, value: string) => {
    setActiveFilters(prev => {
      const current = prev[type] || [];
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      
      return updated.length > 0
        ? { ...prev, [type]: updated }
        : Object.fromEntries(Object.entries(prev).filter(([k]) => k !== type));
    });
  };

  // Clear all filters
  const clearAllFilters = () => {
    setActiveFilters({});
  };

  // Get active filter count
  const getFilterCount = (type: FilterType) => {
    return activeFilters[type]?.length || 0;
  };

  // Get filter label
  const getFilterLabel = (type: FilterType, value: string) => {
    return filterOptions[type].find(opt => opt.value === value)?.label || value;
  };

  if (!query) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-6">
        <div className="text-center">
          <SearchX className="w-20 h-20 text-[var(--text-muted)] mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-3">No search query</h2>
          <p className="text-base text-[var(--text-secondary)]">
            Enter a search term to find videos
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1760px] mx-auto px-6">
      {/* Search Header */}
      <div className="py-6 border-b border-[var(--bg-hover)] mb-6">
        <div className="flex items-center gap-3 mb-3">
          <Search className="w-5 h-5 text-[var(--text-secondary)]" />
          <h1 className="text-2xl font-bold">
            Results for: <span className="text-[var(--accent-primary)]">{query}</span>
          </h1>
        </div>
        
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          About {totalCount.toLocaleString()} results
        </p>

        {/* Active Filters */}
        {Object.keys(activeFilters).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {Object.entries(activeFilters).map(([type, values]) =>
              values.map((value) => (
                <button
                  key={`${type}-${value}`}
                  onClick={() => toggleFilter(type as FilterType, value)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 bg-[rgba(34,211,238,0.1)] border border-[rgba(34,211,238,0.3)] text-[var(--accent-primary)] rounded-full text-sm font-medium transition-opacity hover:opacity-80"
                >
                  {getFilterLabel(type as FilterType, value)}
                  <X className="w-4 h-4" />
                </button>
              ))
            )}
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center h-8 px-3 border border-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full text-sm font-medium transition-colors"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Filters & Sort Bar */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 p-4 md:py-4 md:px-5 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl mb-6">
        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          {(['duration', 'uploadDate', 'category', 'quality'] as FilterType[]).map((type) => {
            const count = getFilterCount(type);
            const label = type === 'uploadDate' ? 'Upload Date' : type.charAt(0).toUpperCase() + type.slice(1);
            
            return (
              <div key={type} className="relative">
                <button
                  onClick={() => setOpenFilter(openFilter === type ? null : type)}
                  className={`h-9 px-4 flex items-center gap-2 rounded-lg text-sm font-medium transition-all ${
                    count > 0
                      ? 'bg-[rgba(34,211,238,0.1)] border border-[var(--accent-primary)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-primary)] border border-[var(--bg-hover)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <Filter className="w-4 h-4" />
                  {label}
                  {count > 0 && (
                    <span className="w-4.5 h-4.5 bg-[var(--accent-primary)] text-black rounded-full text-xs font-bold flex items-center justify-center">
                      {count}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4" />
                </button>

                {/* Filter Dropdown */}
                {openFilter === type && (
                  <div className="absolute top-full left-0 mt-2 min-w-[280px] max-h-[400px] overflow-y-auto bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-xl shadow-xl z-50 p-4">
                    <h3 className="text-sm font-semibold mb-3">{label}</h3>
                    <div className="space-y-2">
                      {filterOptions[type].map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2.5 p-2 rounded-md cursor-pointer hover:bg-[var(--bg-secondary)] transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={activeFilters[type]?.includes(option.value) || false}
                            onChange={() => toggleFilter(type, option.value)}
                            className="w-4.5 h-4.5 border-2 border-[var(--bg-hover)] rounded cursor-pointer"
                          />
                          <span className="text-sm flex-1">{option.label}</span>
                        </label>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-4 border-t border-[var(--bg-hover)] mt-4">
                      <button
                        onClick={() => setOpenFilter(null)}
                        className="flex-1 h-9 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black text-sm font-semibold rounded-md transition-colors"
                      >
                        Apply
                      </button>
                      <button
                        onClick={() => {
                          setActiveFilters(prev =>
                            Object.fromEntries(Object.entries(prev).filter(([k]) => k !== type))
                          );
                        }}
                        className="flex-1 h-9 border border-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-sm font-semibold rounded-md transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sort Dropdown */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full md:w-[200px] h-9 px-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-sm cursor-pointer focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
        >
          <option value="relevance">Relevance</option>
          <option value="date_desc">Upload date (newest)</option>
          <option value="date_asc">Upload date (oldest)</option>
          <option value="views">View count</option>
          <option value="duration">Duration</option>
        </select>
      </div>

      {/* Results */}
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
      ) : results.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <SearchX className="w-20 h-20 text-[var(--text-muted)] mb-6" />
          <h2 className="text-2xl font-bold mb-3">No results found</h2>
          <p className="text-base text-[var(--text-secondary)] max-w-[500px] mx-auto mb-8">
            Try different keywords or remove some filters
          </p>
          <div className="flex flex-col gap-2 items-center text-sm text-[var(--text-secondary)]">
            <p><span className="text-[var(--accent-primary)]">•</span> Try more general keywords</p>
            <p><span className="text-[var(--accent-primary)]">•</span> Check spelling</p>
            <p><span className="text-[var(--accent-primary)]">•</span> Remove some filters</p>
            <p><span className="text-[var(--accent-primary)]">•</span> Browse by category</p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 mb-12">
            {results.map((video: any) => (
              <VideoCard 
                key={video.id} 
                {...video}
                creator={video.creator?.username}
              />
            ))}
          </div>

          {/* Load More */}
          {results.length < totalCount && (
            <div className="flex justify-center py-8">
              <button className="h-12 px-8 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] text-base font-semibold rounded-lg transition-colors flex items-center gap-2">
                Load more results
              </button>
            </div>
          )}
        </>
      )}

      {/* Related Searches */}
      {results.length > 0 && (
        <div className="mt-12 pt-8 border-t border-[var(--bg-hover)]">
          <h3 className="text-lg font-bold mb-4">Related searches</h3>
          <div className="flex flex-wrap gap-3">
            {['related search 1', 'related search 2', 'related search 3', 'related search 4'].map((term, i) => (
              <a
                key={i}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="inline-flex items-center h-9 px-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] rounded-2xl text-sm font-medium transition-all"
              >
                {term}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--accent-primary)]" />
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}
