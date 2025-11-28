'use client';
import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { MessageSquare, Trash2, Video as VideoIcon } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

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

export default function MyCommentsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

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

  const comments = (commentsData?.items || []) as Comment[];

  const deleteCommentMutation = useMutation({
    mutationFn: async ({ videoId, commentId }: { videoId: string; commentId: string }) => {
      await api.delete(`/videos/${videoId}/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-videos-comments'] });
    },
  });

  const handleDelete = (videoId: string, commentId: string, content: string) => {
    if (confirm(`Delete comment: "${content.slice(0, 50)}..."?`)) {
      deleteCommentMutation.mutate({ videoId, commentId });
    }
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Comments</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage comments on your videos ({commentsData?.total || 0} total)
        </p>
      </div>

      {comments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-[var(--bg-secondary)] rounded-xl">
          <MessageSquare className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No comments yet</p>
          <p className="text-sm text-[var(--text-secondary)] mt-2">Comments on your videos will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-[var(--bg-secondary)] rounded-xl p-6">
              {/* Video Info */}
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[var(--bg-hover)]">
                <VideoIcon className="w-4 h-4 text-[var(--accent-primary)]" />
                <span className="text-sm font-medium">{comment.videoTitle}</span>
              </div>

              {/* Comment Content */}
              <div className="flex gap-4">
                {/* Commenter Avatar */}
                {comment.commenterAvatar ? (
                  <img 
                    src={comment.commenterAvatar} 
                    alt={comment.commenterUsername || 'User'} 
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[var(--bg-hover)] flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                )}

                <div className="flex-1">
                  {/* Commenter Info */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium">
                      {comment.commenterDisplayName || comment.commenterUsername || 'Unknown User'}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Comment Text */}
                  <p className="text-[var(--text-secondary)] mb-3">{comment.content}</p>

                  {/* Actions */}
                  <button
                    onClick={() => handleDelete(comment.videoId, comment.id, comment.content)}
                    disabled={deleteCommentMutation.isPending}
                    className="text-sm text-red-500 hover:text-red-400 flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
