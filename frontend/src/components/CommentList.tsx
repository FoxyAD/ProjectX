/**
 * CommentList Component
 * 
 * Displays video comments with real-time updates and threaded replies.
 * Implements YouTube-style flat reply structure per CODING_STANDARDS.md.
 * 
 * Features:
 * - Real-time comment fetching (staleTime: 0)
 * - Threaded replies (flat structure)
 * - Comment form integration
 * - Loading skeleton
 * - Automatic refetch on mount
 * 
 * @param videoId - Video UUID to fetch comments for
 * @param currentUserId - Optional current user ID for permissions
 * 
 * @example
 * ```tsx
 * <CommentList 
 *   videoId="video-123" 
 *   currentUserId="user-456" 
 * />
 * ```
 */

'use client';
import { useQuery } from '@tanstack/react-query';
import { MessageSquare } from 'lucide-react';
import { CommentForm } from './CommentForm';
import { CommentItem } from './CommentItem';
import api from '@/lib/api';

/**
 * Comment interface
 * Represents a single video comment
 */
interface Comment {
  id: string;
  videoId: string;
  userId: string;
  content: string;
  parentId: string | null;
  createdAt: string;
}

/**
 * CommentList props interface
 */
interface CommentListProps {
  /** Video UUID */
  videoId: string;
  /** Optional current user UUID */
  currentUserId?: string;
}

export function CommentList({ videoId, currentUserId }: CommentListProps) {
  const { data: comments = [], isLoading, refetch } = useQuery({
    queryKey: ['comments', videoId],
    queryFn: async () => {
      // Backend: GET /videos/:videoId/comments
      const { data } = await api.get(`/videos/${videoId}/comments`, {
        params: { limit: 50, offset: 0 }
      });
      return data as Comment[];
    },
    staleTime: 0, // Always fetch fresh comments (real-time updates)
    refetchOnMount: true, // Always refetch when component mounts
  });

  const topLevelComments = comments.filter(c => !c.parentId);
  
  // Get all replies for a comment (flat, YouTube style)
  const getAllRepliesFlat = (parentId: string): Comment[] => {
    const directReplies = comments.filter(c => c.parentId === parentId);
    const nestedReplies = directReplies.flatMap(reply => getAllRepliesFlat(reply.id));
    return [...directReplies, ...nestedReplies];
  };

  if (isLoading) {
    return (
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <MessageSquare className="w-5 h-5 text-[var(--text-secondary)]" />
          <h2 className="text-lg font-bold">Comments</h2>
        </div>
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="w-10 h-10 bg-[var(--bg-hover)] rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-[var(--bg-hover)] rounded w-1/4" />
                <div className="h-3 bg-[var(--bg-hover)] rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6 hover:border-[var(--bg-elevated)] transition-colors">
      <div className="flex items-center gap-3 mb-6">
        <MessageSquare className="w-5 h-5 text-[var(--text-secondary)]" />
        <h2 className="text-lg font-bold">
          {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
        </h2>
      </div>

      {/* Comment Form */}
      <div className="mb-8">
        <CommentForm 
          videoId={videoId} 
          onSuccess={() => refetch()} 
        />
      </div>

      {/* Comments List - Scrollable */}
      {topLevelComments.length === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="w-12 h-12 mx-auto mb-3 text-[var(--text-muted)]" />
          <p className="text-sm text-[var(--text-secondary)]">No comments yet</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">Be the first to comment!</p>
        </div>
      ) : (
        <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2 comments-scroll">
          {topLevelComments.map((comment) => (
            <div key={comment.id}>
              <CommentItem
                comment={comment}
                videoId={videoId}
                currentUserId={currentUserId}
                onDelete={() => refetch()}
                onReplySuccess={() => refetch()}
              />
              
              {/* Replies - YouTube Style (2 levels, flat) */}
              {getAllRepliesFlat(comment.id).length > 0 && (
                <div className="ml-12 mt-4 space-y-4 pl-4 border-l-2 border-[var(--bg-hover)]">
                  {getAllRepliesFlat(comment.id).map((reply) => (
                    <CommentItem
                      key={reply.id}
                      comment={reply}
                      videoId={videoId}
                      currentUserId={currentUserId}
                      onDelete={() => refetch()}
                      onReplySuccess={() => refetch()}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
