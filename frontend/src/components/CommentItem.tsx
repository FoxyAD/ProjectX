/**
 * CommentItem Component
 * 
 * Individual comment display with actions (like, dislike, reply, delete).
 * Supports threaded replies per YouTube-style flat structure.
 * 
 * Features:
 * - Like/Dislike buttons
 * - Reply functionality
 * - Delete button (owner/admin only)
 * - Nested reply display
 * - Time ago formatting
 * - Loading states for actions
 * 
 * @param comment - Comment object
 * @param videoId - Video UUID
 * @param currentUserId - Current user ID for permissions
 * @param onDelete - Callback after comment deletion
 * @param onReplySuccess - Callback after successful reply
 * 
 * @example
 * ```tsx
 * <CommentItem
 *   comment={commentData}
 *   videoId="video-123"
 *   currentUserId="user-456"
 *   onDelete={() => refetch()}
 *   onReplySuccess={() => refetch()}
 * />
 * ```
 */

'use client';
import { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, MessageSquare, MoreVertical, Trash2 } from 'lucide-react';
import { CommentForm } from './CommentForm';
import { useConfirm } from './ConfirmModal';
import { showToast } from '@/lib/toast';
import api from '@/lib/api';
import { logger } from '@/lib/logger';

/**
 * Comment interface
 */
interface Comment {
  id: string;
  videoId: string;
  userId: string;
  content: string;
  parentId: string | null;
  createdAt: string;
}

interface CommentItemProps {
  comment: Comment;
  videoId: string;
  currentUserId?: string;
  onDelete?: (commentId: string) => void;
  onReplySuccess?: () => void;
}

export function CommentItem({ 
  comment, 
  videoId, 
  currentUserId,
  onDelete,
  onReplySuccess 
}: CommentItemProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [dislikesCount, setDislikesCount] = useState(0);
  const [userReaction, setUserReaction] = useState<'like' | 'dislike' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { confirm } = useConfirm();

  const isOwnComment = currentUserId === comment.userId;

  // Fetch likes/dislikes on mount
  useEffect(() => {
    fetchLikes();
  }, [comment.id]);

  const fetchLikes = async () => {
    try {
      const { data } = await api.get(`/videos/${videoId}/comments/${comment.id}/likes`);
      setLikesCount(data.likesCount);
      setDislikesCount(data.dislikesCount);
      setUserReaction(data.userReaction);
    } catch (error) {
      // Silent fail - likes not critical
    }
  };

  const handleLike = async () => {
    if (!currentUserId || isLoading) return;
    
    setIsLoading(true);
    try {
      if (userReaction === 'like') {
        // Remove like
        await api.delete(`/videos/${videoId}/comments/${comment.id}/like`);
        setUserReaction(null);
        setLikesCount(prev => Math.max(0, prev - 1));
      } else {
        // Add/change to like
        await api.post(`/videos/${videoId}/comments/${comment.id}/like`);
        if (userReaction === 'dislike') {
          setDislikesCount(prev => Math.max(0, prev - 1));
        }
        setUserReaction('like');
        setLikesCount(prev => prev + 1);
      }
    } catch (error) {
      logger.error('Failed to like comment', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDislike = async () => {
    if (!currentUserId || isLoading) return;
    
    setIsLoading(true);
    try {
      if (userReaction === 'dislike') {
        // Remove dislike
        await api.delete(`/videos/${videoId}/comments/${comment.id}/like`);
        setUserReaction(null);
        setDislikesCount(prev => Math.max(0, prev - 1));
      } else {
        // Add/change to dislike
        await api.post(`/videos/${videoId}/comments/${comment.id}/dislike`);
        if (userReaction === 'like') {
          setLikesCount(prev => Math.max(0, prev - 1));
        }
        setUserReaction('dislike');
        setDislikesCount(prev => prev + 1);
      }
    } catch (error) {
      logger.error('Failed to dislike comment', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Delete Comment',
      message: 'Are you sure you want to delete this comment? This action cannot be undone.',
      confirmText: 'Delete',
      variant: 'danger',
    });

    if (!confirmed) return;

    try {
      // Backend: DELETE /videos/:videoId/comments/:commentId
      await api.delete(`/videos/${videoId}/comments/${comment.id}`);
      showToast.success('Comment deleted');
      onDelete?.(comment.id);
    } catch {
      showToast.error('Failed to delete comment');
    }
    setShowMenu(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    if (days < 365) return `${Math.floor(days / 30)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
  };

  return (
    <div className="flex gap-3">
      <div className="w-10 h-10 bg-[var(--bg-secondary)] rounded-full flex-shrink-0" />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            User {comment.userId.slice(0, 8)}
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            {formatDate(comment.createdAt)}
          </span>
        </div>
        
        <p className="text-sm text-[var(--text-primary)] leading-relaxed mb-2">
          {comment.content}
        </p>
        
        <div className="flex items-center gap-1">
          <button 
            onClick={handleLike}
            disabled={!currentUserId || isLoading}
            className={`flex items-center gap-1 h-8 px-2 rounded-lg hover:bg-[var(--bg-hover)] transition-colors group ${
              !currentUserId ? 'opacity-50 cursor-not-allowed' : ''
            } ${
              userReaction === 'like' ? 'text-[var(--accent-primary)]' : ''
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 transition-colors ${
              userReaction === 'like' 
                ? 'text-[var(--accent-primary)]' 
                : 'text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)]'
            }`} />
            <span className={`text-xs ${
              userReaction === 'like'
                ? 'text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
            }`}>{likesCount}</span>
          </button>
          
          <button 
            onClick={handleDislike}
            disabled={!currentUserId || isLoading}
            className={`flex items-center gap-1 h-8 px-2 rounded-lg hover:bg-[var(--bg-hover)] transition-colors group ${
              !currentUserId ? 'opacity-50 cursor-not-allowed' : ''
            } ${
              userReaction === 'dislike' ? 'text-[var(--accent-primary)]' : ''
            }`}
          >
            <ThumbsDown className={`w-3.5 h-3.5 transition-colors ${
              userReaction === 'dislike'
                ? 'text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
            }`} />
          </button>
          
          <button
            onClick={() => setShowReplyForm(!showReplyForm)}
            className="flex items-center gap-1 h-8 px-2 rounded-lg hover:bg-[var(--bg-hover)] transition-colors group"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-colors" />
            <span className="text-xs text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] font-medium">Reply</span>
          </button>

          {isOwnComment && (
            <div className="relative ml-auto">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="h-8 w-8 rounded-lg hover:bg-[var(--bg-hover)] transition-colors flex items-center justify-center"
              >
                <MoreVertical className="w-4 h-4 text-[var(--text-secondary)]" />
              </button>
              
              {showMenu && (
                <div className="absolute right-0 mt-1 bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-lg shadow-xl py-1 min-w-[120px] z-[60]">
                  <button
                    onClick={handleDelete}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-[var(--bg-hover)] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        
        {showReplyForm && (
          <div className="mt-3">
            <CommentForm
              videoId={videoId}
              parentId={comment.id}
              onSuccess={() => {
                setShowReplyForm(false);
                onReplySuccess?.();
              }}
              onCancel={() => setShowReplyForm(false)}
              placeholder="Add a reply..."
              autoFocus
            />
          </div>
        )}
      </div>
    </div>
  );
}
