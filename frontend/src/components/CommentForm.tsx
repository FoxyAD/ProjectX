/**
 * CommentForm Component
 * 
 * Form for posting video comments and replies per CODING_STANDARDS.md.
 * Handles authentication state and submission with error handling.
 * 
 * Features:
 * - Auto-focus on mount
 * - Character counter (optional)
 * - Loading state during submission
 * - Error handling with toast notifications
 * - Reply support (parentId)
 * 
 * @param videoId - Video UUID to post comment to
 * @param parentId - Optional parent comment ID for replies
 * @param onSuccess - Callback after successful post
 * @param onCancel - Optional callback for cancel action
 * @param placeholder - Optional textarea placeholder text
 * 
 * @example
 * ```tsx
 * // Top-level comment
 * <CommentForm 
 *   videoId="video-123" 
 *   onSuccess={() => refetch()} 
 * />
 * 
 * // Reply to comment
 * <CommentForm 
 *   videoId="video-123" 
 *   parentId="comment-456"
 *   onSuccess={() => refetch()}
 *   onCancel={() => setShowReply(false)}
 * />
 * ```
 */

'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';

/**
 * CommentForm props interface
 */
interface CommentFormProps {
  /** Video UUID */
  videoId: string;
  /** Optional parent comment ID for replies */
  parentId?: string | null;
  /** Callback executed after successful comment post */
  onSuccess?: () => void;
  /** Optional callback for cancel button */
  onCancel?: () => void;
  /** Optional textarea placeholder */
  placeholder?: string;
  /** Auto-focus on mount */
  autoFocus?: boolean;
}

/**
 * CommentForm component
 * 
 * Handles comment posting and reply functionality
 * 
 * @param props CommentFormProps
 * @returns JSX.Element
 */
export function CommentForm({ 
  videoId, 
  parentId = null, 
  onSuccess, 
  onCancel,
  placeholder = "Add a comment...",
  autoFocus = false
}: CommentFormProps) {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    
    try {
      // Backend endpoint: POST /videos/:videoId/comments
      await api.post(`/videos/${videoId}/comments`, {
        content: content.trim(),
        parentId,
      });

      setContent('');
      onSuccess?.();
    } catch (error: unknown) {
      // Show user-friendly error message via toast
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 401) {
        showToast.error('Please sign in to post comments');
      } else {
        showToast.error('Failed to post comment. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <div className="w-10 h-10 bg-[var(--bg-secondary)] rounded-full flex-shrink-0" />
      
      <div className="flex-1 flex flex-col gap-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          disabled={isSubmitting}
          className="w-full bg-transparent border-b border-[var(--bg-hover)] focus:border-[var(--accent-primary)] outline-none py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors disabled:opacity-50"
        />
        
        {content.trim() && (
          <div className="flex justify-end gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isSubmitting}
                className="h-9 px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-4 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isSubmitting ? (
                <span className="animate-spin">⏳</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  {parentId ? 'Reply' : 'Comment'}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
