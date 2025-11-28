'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Hash, Video } from 'lucide-react';
import api from '@/lib/api';

interface Tag {
  id: string;
  name: string;
  slug: string;
  videoCount: number;
}

export default function TagsPage() {
  const { data: tags = [], isLoading } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn: async () => {
      const { data } = await api.get('/tags');
      return data;
    },
  });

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
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="border-b border-[var(--bg-hover)] bg-[var(--bg-primary)] sticky top-[56px] z-10">
        <div className="max-w-[1800px] mx-auto px-6 py-6">
          <div className="flex items-center gap-3 mb-2">
            <Hash className="w-8 h-8 text-[var(--accent-primary)]" />
            <h1 className="text-3xl font-bold">Browse Tags</h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Explore {tags.length} tags • Discover content by tags
          </p>
        </div>
      </div>

      {/* Tags Grid */}
      <div className="max-w-[1800px] mx-auto px-6 py-8">
        <div className="flex flex-wrap gap-3">
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/tag/${tag.slug}`}
              className="group"
            >
              <div className="flex items-center gap-2 px-5 py-3 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-full hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 transition-all duration-200">
                <Hash className="w-4 h-4 text-[var(--accent-primary)]" />
                <span className="font-medium group-hover:text-[var(--accent-primary)] transition-colors">
                  {tag.name}
                </span>
                <span className="text-xs text-[var(--text-secondary)] ml-2">
                  ({tag.videoCount || 0})
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Empty State */}
        {tags.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <Hash className="w-20 h-20 text-[var(--text-secondary)] mb-4" />
            <h3 className="text-xl font-bold mb-2">No tags found</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Tags will appear here once they are created
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
