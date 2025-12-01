'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Hash, TrendingUp, Search, Video } from 'lucide-react';
import api from '@/lib/api';
import { useState, useMemo } from 'react';

interface Tag {
  id: string;
  name: string;
  slug: string;
  videoCount: number;
}

export default function TagsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'name'>('popular');

  const { data: tags = [], isLoading } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn: async () => {
      const { data } = await api.get('/tags');
      return data;
    },
  });

  // Filter and sort tags
  const filteredTags = useMemo(() => {
    let result = [...tags];
    
    // Filter by search
    if (searchQuery) {
      result = result.filter(t => 
        t.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Sort
    if (sortBy === 'popular') {
      result.sort((a, b) => (b.videoCount || 0) - (a.videoCount || 0));
    } else {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return result;
  }, [tags, searchQuery, sortBy]);

  // Stats
  const totalVideos = tags.reduce((sum, t) => sum + (t.videoCount || 0), 0);
  const topTag = [...tags].sort((a, b) => (b.videoCount || 0) - (a.videoCount || 0))[0];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-[var(--text-secondary)]">Loading tags...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[var(--accent-primary)]/10 rounded-xl flex items-center justify-center">
            <Hash className="w-6 h-6 text-[var(--accent-primary)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Browse Tags</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Discover content by tags
            </p>
          </div>
        </div>
        
        {/* Sort Toggle */}
        <div className="flex items-center gap-2 bg-[var(--bg-secondary)] rounded-lg p-1">
          <button
            onClick={() => setSortBy('popular')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              sortBy === 'popular' 
                ? 'bg-[var(--bg-hover)] text-white' 
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            Popular
          </button>
          <button
            onClick={() => setSortBy('name')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              sortBy === 'name' 
                ? 'bg-[var(--bg-hover)] text-white' 
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            A-Z
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <Hash className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{tags.length}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Tags</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Video className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalVideos}</p>
              <p className="text-xs text-[var(--text-secondary)]">Tagged Videos</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold truncate max-w-[100px]">{topTag?.name || '-'}</p>
              <p className="text-xs text-[var(--text-secondary)]">Most Popular</p>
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
                placeholder="Search tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none"
              />
              <p className="text-xs text-[var(--text-secondary)]">Search</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tags Cloud */}
      {filteredTags.length > 0 ? (
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <div className="flex flex-wrap gap-3">
            {filteredTags.map((tag, index) => {
              // Size based on popularity (top 10 get larger sizes)
              const isTop10 = index < 10 && sortBy === 'popular';
              const sizeClass = isTop10 
                ? index < 3 ? 'text-lg px-6 py-3' : 'text-base px-5 py-2.5'
                : 'text-sm px-4 py-2';
              
              return (
                <Link
                  key={tag.id}
                  href={`/tag/${tag.slug}`}
                  className="group"
                >
                  <div className={`flex items-center gap-2 ${sizeClass} bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-full hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 transition-all duration-200`}>
                    <Hash className={`${isTop10 && index < 3 ? 'w-5 h-5' : 'w-4 h-4'} text-[var(--accent-primary)]`} />
                    <span className="font-medium group-hover:text-[var(--accent-primary)] transition-colors">
                      {tag.name}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] ml-1">
                      {tag.videoCount || 0}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-[var(--bg-secondary)] rounded-xl">
          {searchQuery ? (
            <>
              <Search className="w-16 h-16 text-[var(--text-muted)] mb-4" />
              <p className="text-lg font-medium">No tags found</p>
              <p className="text-sm text-[var(--text-secondary)] mt-2">Try a different search term</p>
            </>
          ) : (
            <>
              <Hash className="w-16 h-16 text-[var(--text-muted)] mb-4" />
              <p className="text-lg font-medium">No tags yet</p>
              <p className="text-sm text-[var(--text-secondary)] mt-2">Tags will appear here once created</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
