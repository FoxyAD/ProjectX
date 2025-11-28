/**
 * useComments Hook
 * 
 * Custom hook for comment operations per CODING_STANDARDS.md
 * Handles fetching comments, posting, liking, and replying
 * 
 * @param videoId - Video UUID
 * 
 * @example
 * ```tsx
 * const { comments, isLoading, postComment, likeComment, replyToComment } = useComments('video-id');
 * 
 * await postComment('Great video!');
 * await likeComment('comment-id-123');
 * await replyToComment('comment-id-123', 'Thanks!');
 * ```
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { logger } from '@/lib/logger';

const commentsLogger = logger.createScoped('useComments');

interface Comment {
  id: string;
  videoId: string;
  userId: string;
  content: string;
  parentId: string | null;
  createdAt: string;
  likesCount?: number;
  dislikesCount?: number;
  userReaction?: 'like' | 'dislike' | null;
}

export function useComments(videoId: string) {
  const queryClient = useQueryClient();

  // Fetch comments
  const { data: comments = [], isLoading, error, refetch } = useQuery<Comment[]>({
    queryKey: ['comments', videoId],
    queryFn: async () => {
      commentsLogger.debug('Fetching comments', { videoId });
      const { data } = await api.get(`/videos/${videoId}/comments`, {
        params: { limit: 50, offset: 0 }
      });
      return data;
    },
    staleTime: 0, // Always fetch fresh (real-time updates)
    refetchOnMount: true,
    enabled: !!videoId,
  });

  // Post comment mutation
  const postCommentMutation = useMutation({
    mutationFn: async ({ content, parentId }: { content: string; parentId?: string }) => {
      commentsLogger.info('Posting comment', { videoId, hasParent: !!parentId });
      
      const payload = parentId 
        ? { content, videoId, parentId }
        : { content, videoId };
        
      const { data } = await api.post(`/videos/${videoId}/comments`, payload);
      return data;
    },
    onSuccess: () => {
      commentsLogger.info('Comment posted successfully');
      queryClient.invalidateQueries({ queryKey: ['comments', videoId] });
      showToast('Comment posted!', 'success');
    },
    onError: (error: any) => {
      commentsLogger.error('Failed to post comment', error);
      const message = error.response?.data?.message || 'Failed to post comment';
      showToast(message, 'error');
    },
  });

  // Like comment mutation
  const likeCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      commentsLogger.debug('Liking comment', { commentId });
      await api.post(`/comments/${commentId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', videoId] });
    },
    onError: (error: any) => {
      commentsLogger.error('Failed to like comment', error);
      showToast('Failed to like comment', 'error');
    },
  });

  // Dislike comment mutation
  const dislikeCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      commentsLogger.debug('Disliking comment', { commentId });
      await api.post(`/comments/${commentId}/dislike`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', videoId] });
    },
    onError: (error: any) => {
      commentsLogger.error('Failed to dislike comment', error);
      showToast('Failed to dislike comment', 'error');
    },
  });

  // Delete comment mutation
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      commentsLogger.warn('Deleting comment', { commentId });
      await api.delete(`/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', videoId] });
      showToast('Comment deleted', 'success');
    },
    onError: (error: any) => {
      commentsLogger.error('Failed to delete comment', error);
      showToast('Failed to delete comment', 'error');
    },
  });

  // Helper functions
  const postComment = async (content: string, parentId?: string) => {
    return postCommentMutation.mutateAsync({ content, parentId });
  };

  const replyToComment = async (parentId: string, content: string) => {
    return postCommentMutation.mutateAsync({ content, parentId });
  };

  const likeComment = async (commentId: string) => {
    return likeCommentMutation.mutateAsync(commentId);
  };

  const dislikeComment = async (commentId: string) => {
    return dislikeCommentMutation.mutateAsync(commentId);
  };

  const deleteComment = async (commentId: string) => {
    return deleteCommentMutation.mutateAsync(commentId);
  };

  return {
    // Data
    comments,
    isLoading,
    error,
    
    // Actions
    postComment,
    replyToComment,
    likeComment,
    dislikeComment,
    deleteComment,
    refetch,
    
    // Loading states
    isPostingComment: postCommentMutation.isPending,
    isLikingComment: likeCommentMutation.isPending,
    isDeletingComment: deleteCommentMutation.isPending,
  };
}
