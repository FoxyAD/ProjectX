'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { CategoryManagementAdvanced } from '@/components/admin/CategoryManagementAdvanced';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { FolderOpen, Video, TrendingUp, Plus } from 'lucide-react';

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  // 🔒 SECURITY: Redirect non-admin users
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Fetch categories stats
  const { data: categoriesData } = useQuery({
    queryKey: ['admin', 'categories-stats'],
    queryFn: async () => {
      const { data } = await api.get('/categories');
      return data;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  const categories = categoriesData || [];
  const totalVideos = categories.reduce((sum: number, c: any) => sum + (c.videoCount || 0), 0);
  const topCategory = categories.length > 0 
    ? [...categories].sort((a: any, b: any) => (b.videoCount || 0) - (a.videoCount || 0))[0]
    : null;

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Category Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Organize videos with categories
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <FolderOpen className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{categories.length}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Categories</p>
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
              <p className="text-xs text-[var(--text-secondary)]">Videos Categorized</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold truncate max-w-[120px]">{topCategory?.name || '-'}</p>
              <p className="text-xs text-[var(--text-secondary)]">Most Popular</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Plus className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{categories.length > 0 ? Math.round(totalVideos / categories.length) : 0}</p>
              <p className="text-xs text-[var(--text-secondary)]">Avg Videos/Category</p>
            </div>
          </div>
        </div>
      </div>

      <CategoryManagementAdvanced />
    </div>
  );
}
