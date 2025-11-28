'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { MessageSquare, Check, X, Loader2, Filter } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';

interface Comment {
  id: string;
  content: string;
  videoId: string;
  videoTitle: string;
  userId: string;
  username: string;
  userEmail: string;
  moderationStatus: string;
  createdAt: string;
}

export default function CommentReviewPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('pending');

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'MODERATOR' && user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || (user?.role !== 'MODERATOR' && user?.role !== 'ADMIN')) {
    return null;
  }

  // Fetch comments
  const { data, isLoading } = useQuery({
    queryKey: ['moderator-comments', statusFilter],
    queryFn: async () => {
      const { data } = await api.get('/moderator/comments', {
        params: { status: statusFilter, limit: 50, offset: 0 }
      });
      return data;
    },
  });

  const comments: Comment[] = data?.items || [];

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: async (commentId: string) => {
      await api.put(`/moderator/comments/${commentId}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderator-comments'] });
      showToast.success('Comment approved successfully!');
    },
    onError: (error: any) => {
      showToast.error(error.response?.data?.message || 'Failed to approve comment');
    },
  });

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: async (commentId: string) => {
      await api.put(`/moderator/comments/${commentId}/reject`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderator-comments'] });
      showToast.success('Comment rejected successfully!');
    },
    onError: (error: any) => {
      showToast.error(error.response?.data?.message || 'Failed to reject comment');
    },
  });

  const handleApprove = (commentId: string) => {
    approveMutation.mutate(commentId);
  };

  const handleReject = (commentId: string) => {
    rejectMutation.mutate(commentId);
  };

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Comment Review</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Review and moderate user comments ({comments.length} {statusFilter})
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6">
        <Filter className="w-5 h-5 text-[var(--text-secondary)]" />
        <button
          onClick={() => setStatusFilter('pending')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            statusFilter === 'pending'
              ? 'bg-[var(--accent-primary)] text-black'
              : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setStatusFilter('approved')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            statusFilter === 'approved'
              ? 'bg-[var(--accent-primary)] text-black'
              : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setStatusFilter('rejected')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            statusFilter === 'rejected'
              ? 'bg-[var(--accent-primary)] text-black'
              : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          Rejected
        </button>
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            statusFilter === 'all'
              ? 'bg-[var(--accent-primary)] text-black'
              : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          All
        </button>
      </div>

      {/* Comments List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
        </div>
      ) : comments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-[var(--bg-secondary)] rounded-xl">
          <MessageSquare className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No {statusFilter} comments</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* Comment content */}
                  <p className="text-base mb-4">{comment.content}</p>

                  {/* Metadata */}
                  <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)] mb-4">
                    <span>By: <strong>{comment.username}</strong></span>
                    <span>•</span>
                    <span>Video: <strong>{comment.videoTitle}</strong></span>
                    <span>•</span>
                    <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                  </div>

                  {/* Status badge */}
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      comment.moderationStatus === 'approved'
                        ? 'bg-green-500/10 text-green-500'
                        : comment.moderationStatus === 'rejected'
                        ? 'bg-red-500/10 text-red-500'
                        : 'bg-yellow-500/10 text-yellow-500'
                    }`}
                  >
                    {comment.moderationStatus}
                  </span>
                </div>

                {/* Actions */}
                {comment.moderationStatus === 'pending' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApprove(comment.id)}
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                      className="p-2 bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-white rounded-lg transition-colors disabled:opacity-50"
                      title="Approve"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleReject(comment.id)}
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                      className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-colors disabled:opacity-50"
                      title="Reject"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
