'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { TagManagementAdvanced } from '@/components/admin/TagManagementAdvanced';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Tag, Hash, TrendingUp, Video } from 'lucide-react';

export default function AdminTagsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  // 🔒 SECURITY: Redirect non-admin users
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Fetch tags stats
  const { data: tagsData } = useQuery({
    queryKey: ['admin', 'tags-stats'],
    queryFn: async () => {
      const { data } = await api.get('/tags');
      return data;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  const tags = tagsData || [];
  const totalUsage = tags.reduce((sum: number, t: any) => sum + (t.videoCount || 0), 0);
  const topTag = tags.length > 0 
    ? [...tags].sort((a: any, b: any) => (b.videoCount || 0) - (a.videoCount || 0))[0]
    : null;
  const unusedTags = tags.filter((t: any) => !t.videoCount || t.videoCount === 0).length;

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Tag Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Organize videos with tags
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <Tag className="w-5 h-5 text-[var(--accent-primary)]" />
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
              <p className="text-2xl font-bold">{totalUsage}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Usage</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold truncate max-w-[120px]">{topTag?.name || '-'}</p>
              <p className="text-xs text-[var(--text-secondary)]">Most Used</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <Hash className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{unusedTags}</p>
              <p className="text-xs text-[var(--text-secondary)]">Unused Tags</p>
            </div>
          </div>
        </div>
      </div>

      <TagManagementAdvanced />
    </div>
  );
}
