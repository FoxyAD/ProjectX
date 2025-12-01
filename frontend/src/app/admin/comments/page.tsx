'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { CommentModerationAdvanced } from '@/components/admin/CommentModerationAdvanced';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { MessageSquare, Calendar, Users, AlertTriangle } from 'lucide-react';

export default function AdminCommentsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  // 🔒 SECURITY: Redirect non-admin users
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Fetch comments stats
  const { data: commentsData } = useQuery({
    queryKey: ['admin', 'comments-stats'],
    queryFn: async () => {
      const { data } = await api.get('/admin/comments', { params: { limit: 1000 } });
      return data;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  const comments = commentsData?.comments || [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayComments = comments.filter((c: any) => {
    const commentDate = new Date(c.createdAt);
    return commentDate >= today;
  }).length;
  
  const uniqueUsers = new Set(comments.map((c: any) => c.userId)).size;
  const flaggedComments = comments.filter((c: any) => c.isFlagged).length;

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Comment Moderation</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Review and moderate user comments
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{comments.length}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Comments</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{todayComments}</p>
              <p className="text-xs text-[var(--text-secondary)]">Today</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{uniqueUsers}</p>
              <p className="text-xs text-[var(--text-secondary)]">Unique Users</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{flaggedComments}</p>
              <p className="text-xs text-[var(--text-secondary)]">Flagged</p>
            </div>
          </div>
        </div>
      </div>

      <CommentModerationAdvanced />
    </div>
  );
}
