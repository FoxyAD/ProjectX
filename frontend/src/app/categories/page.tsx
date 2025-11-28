'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Grid3x3, Video } from 'lucide-react';
import api from '@/lib/api';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  videoCount: number;
}

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories/active');
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-[var(--text-secondary)]">Loading categories...</p>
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
            <Grid3x3 className="w-8 h-8 text-[var(--accent-primary)]" />
            <h1 className="text-3xl font-bold">Browse Categories</h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Explore {categories.length} categories • Find your favorite content
          </p>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="max-w-[1800px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              className="group block"
            >
              <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6 hover:border-[var(--accent-primary)] hover:bg-[var(--bg-hover)] transition-all duration-200">
                {/* Icon */}
                <div className="flex items-center justify-center w-16 h-16 bg-[var(--accent-primary)]/10 rounded-lg mb-4 group-hover:bg-[var(--accent-primary)]/20 transition-colors">
                  <Video className="w-8 h-8 text-[var(--accent-primary)]" />
                </div>

                {/* Category Name */}
                <h3 className="text-lg font-bold mb-2 group-hover:text-[var(--accent-primary)] transition-colors">
                  {category.name}
                </h3>

                {/* Description */}
                {category.description && (
                  <p className="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2">
                    {category.description}
                  </p>
                )}

                {/* Video Count */}
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Video className="w-4 h-4" />
                  <span>{category.videoCount || 0} videos</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Empty State */}
        {categories.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <Grid3x3 className="w-20 h-20 text-[var(--text-secondary)] mb-4" />
            <h3 className="text-xl font-bold mb-2">No categories found</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Categories will appear here once they are created
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
