'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { 
  MessageSquare, Trash2, Video as VideoIcon, Filter, Reply,
  User, Calendar, ExternalLink, Loader2
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';
import Link from 'next/link';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  videoId: string;
  userId: string;
  videoTitle: string;
  commenterUsername: string;
  commenterDisplayName: string;
  commenterAvatar: string;
}

type FilterType = 'all' | 'recent' | 'oldest';

export default function MyCommentsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [filter, setFilter] = useState<FilterType>('recent');

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
    return null;
  }

  // Fetch comments on user's videos
  const { data: commentsData, isLoading } = useQuery({
    queryKey: ['my-videos-comments'],
    queryFn: async () => {
      const { data } = await api.get('/users/me/videos/comments', {
        params: { limit: 50, offset: 0 }
      });
      return data;
    },
  });

  const allComments = (commentsData?.items || []) as Comment[];
  
  // Filter and sort comments
  const comments = [...allComments].sort((a, b) => {
    if (filter === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Group comments by video
  const commentsByVideo = comments.reduce((acc, comment) => {
    if (!acc[comment.videoId]) {
      acc[comment.videoId] = { title: comment.videoTitle, comments: [] };
    }
    acc[comment.videoId].comments.push(comment);
    return acc;
  }, {} as Record<string, { title: string; comments: Comment[] }>);

  const deleteCommentMutation = useMutation({
    mutationFn: async ({ videoId, commentId }: { videoId: string; commentId: string }) => {
      await api.delete(`/videos/${videoId}/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-videos-comments'] });
      showToast.success('Comment deleted');
    },
    onError: () => {
      showToast.error('Failed to delete comment');
    },
  });

  const handleDelete = async (videoId: string, commentId: string, content: string) => {
    const confirmed = await confirm({
      title: 'Delete Comment',
      message: `Delete comment: "${content.slice(0, 50)}..."?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      deleteCommentMutation.mutate({ videoId, commentId });
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="px-6 py-6 max-w-[1760px] mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">Loading comments...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Comments</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {allComments.length} comments on {Object.keys(commentsByVideo).length} videos
          </p>
        </div>
        
        {/* Filter */}
        <div className="flex items-center gap-2 bg-[var(--bg-secondary)] rounded-lg p-1">
          {[
            { value: 'recent', label: 'Recent' },
            { value: 'oldest', label: 'Oldest' },
          ].map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value as FilterType)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filter === f.value 
                  ? 'bg-[var(--bg-hover)] text-white' 
                  : 'text-[var(--text-secondary)] hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="w-4 h-4 text-[var(--accent-primary)]" />
            <span className="text-xs text-[var(--text-secondary)]">Total</span>
          </div>
          <p className="text-xl font-bold">{allComments.length}</p>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <VideoIcon className="w-4 h-4 text-blue-500" />
            <span className="text-xs text-[var(--text-secondary)]">Videos</span>
          </div>
          <p className="text-xl font-bold">{Object.keys(commentsByVideo).length}</p>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-green-500" />
            <span className="text-xs text-[var(--text-secondary)]">Today</span>
          </div>
          <p className="text-xl font-bold">
            {allComments.filter(c => {
              const today = new Date();
              const commentDate = new Date(c.createdAt);
              return commentDate.toDateString() === today.toDateString();
            }).length}
          </p>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-purple-500" />
            <span className="text-xs text-[var(--text-secondary)]">Unique Users</span>
          </div>
          <p className="text-xl font-bold">
            {new Set(allComments.map(c => c.userId)).size}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
        </div>
      ) : comments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-[var(--bg-secondary)] rounded-xl">
          <MessageSquare className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No comments yet</p>
          <p className="text-sm text-[var(--text-secondary)] mt-2">Comments on your videos will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)]/30 transition-colors">
              <div className="flex gap-3">
                {/* Avatar */}
                {comment.commenterAvatar ? (
                  <img 
                    src={comment.commenterAvatar} 
                    alt={comment.commenterUsername || 'User'} 
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[var(--bg-hover)] flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-[var(--text-muted)]" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  {/* Header Row */}
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium text-sm truncate">
                        {comment.commenterDisplayName || comment.commenterUsername || 'Unknown User'}
                      </span>
                      <span className="text-xs text-[var(--text-muted)] flex-shrink-0">
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDelete(comment.videoId, comment.id, comment.content)}
                      disabled={deleteCommentMutation.isPending}
                      className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50 flex-shrink-0"
                      title="Delete comment"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>

                  {/* Comment Text */}
                  <p className="text-sm text-[var(--text-secondary)] mb-2">{comment.content}</p>

                  {/* Video Link */}
                  <Link 
                    href={`/watch/${comment.videoId}`}
                    className="inline-flex items-center gap-1.5 text-xs text-[var(--accent-primary)] hover:text-[var(--accent-hover)] transition-colors"
                  >
                    <VideoIcon className="w-3 h-3" />
                    {comment.videoTitle}
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
