import { MessageSquare, Trash2, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

interface Comment {
  id: string;
  videoId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export function CommentModeration() {
  const queryClient = useQueryClient();

  const { data: allComments, isLoading } = useQuery({
    queryKey: ['admin', 'all-comments'],
    queryFn: async () => {
      const videos = await api.get('/videos', { params: { limit: 20 } });
      const comments = await Promise.all(
        (videos.data || []).map(async (video: any) => {
          try {
            const res = await api.get(`/videos/${video.id}/comments`);
            return res.data.map((c: any) => ({ ...c, videoTitle: video.title }));
          } catch { return []; }
        })
      );
      return comments.flat();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async ({ videoId, commentId }: { videoId: string; commentId: string }) => {
      await api.delete(`/videos/${videoId}/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'all-comments'] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-1">Comment Moderation</h2>
        <p className="text-xs text-[var(--text-secondary)]">Review and moderate comments</p>
      </div>

      {!allComments || allComments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <MessageSquare className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-sm text-[var(--text-secondary)]">No comments yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {allComments.map((comment: any) => (
            <div key={comment.id} className="p-4 bg-[var(--bg-elevated)] rounded-lg">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="text-xs text-[var(--text-muted)] mb-2">
                    Video: {comment.videoTitle || comment.videoId}
                  </div>
                  <p className="text-sm">{comment.content}</p>
                  <div className="text-xs text-[var(--text-secondary)] mt-2">
                    {new Date(comment.createdAt).toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={() => deleteMutation.mutate({ videoId: comment.videoId, commentId: comment.id })}
                  disabled={deleteMutation.isPending}
                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
