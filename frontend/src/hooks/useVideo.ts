/**
 * useVideo Hook
 * 
 * Custom hook for video operations per CODING_STANDARDS.md
 * Handles video fetching, liking, favorites, and related operations
 * 
 * @param videoId - Video UUID
 * 
 * @example
 * ```tsx
 * const { video, isLoading, like, dislike, favorite, unfavorite } = useVideo('video-id-123');
 * 
 * await like();
 * await favorite();
 * ```
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { logger } from '@/lib/logger';

const videoLogger = logger.createScoped('useVideo');

interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  hlsUrl: string;
  duration: number;
  viewsCount: number;
  likesCount: number;
  createdAt: string;
  creator: string;
  userHasLiked?: boolean;
  userHasDisliked?: boolean;
  userHasFavorited?: boolean;
  status: 'processing' | 'ready' | 'failed';
}

export function useVideo(videoId: string) {
  const queryClient = useQueryClient();

  // Fetch video data
  const { data: video, isLoading, error } = useQuery<Video>({
    queryKey: ['video', videoId],
    queryFn: async () => {
      videoLogger.debug('Fetching video', { videoId });
      const { data } = await api.get(`/videos/${videoId}`);
      return data;
    },
    enabled: !!videoId,
  });

  // Like mutation
  const likeMutation = useMutation({
    mutationFn: async () => {
      if (video?.userHasLiked) {
        videoLogger.debug('Unliking video', { videoId });
        await api.delete(`/videos/${videoId}/like`);
      } else {
        videoLogger.debug('Liking video', { videoId });
        await api.post(`/videos/${videoId}/like`);
      }
    },
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['video', videoId] });
      showToast(video?.userHasLiked ? 'Like removed' : 'Video liked!', 'success');
    },
    onError: (error: any) => {
      videoLogger.error('Like operation failed', error);
      showToast('Failed to like video', 'error');
    },
  });

  // Dislike mutation
  const dislikeMutation = useMutation({
    mutationFn: async () => {
      videoLogger.debug('Disliking video', { videoId });
      await api.post(`/videos/${videoId}/dislike`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['video', videoId] });
      showToast('Video disliked', 'success');
    },
    onError: (error: any) => {
      videoLogger.error('Dislike operation failed', error);
      showToast('Failed to dislike video', 'error');
    },
  });

  // Favorite mutation
  const favoriteMutation = useMutation({
    mutationFn: async () => {
      if (video?.userHasFavorited) {
        videoLogger.debug('Removing from favorites', { videoId });
        await api.delete(`/users/me/favorites/${videoId}`);
      } else {
        videoLogger.debug('Adding to favorites', { videoId });
        await api.post(`/users/me/favorites/${videoId}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['video', videoId] });
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      showToast(
        video?.userHasFavorited ? 'Removed from favorites' : 'Added to favorites!',
        'success'
      );
    },
    onError: (error: any) => {
      videoLogger.error('Favorite operation failed', error);
      showToast('Failed to update favorites', 'error');
    },
  });

  return {
    // Data
    video,
    isLoading,
    error,
    
    // Actions
    like: () => likeMutation.mutateAsync(),
    dislike: () => dislikeMutation.mutateAsync(),
    favorite: () => favoriteMutation.mutateAsync(),
    unfavorite: () => favoriteMutation.mutateAsync(), // Same as favorite (toggles)
    
    // Loading states
    isLiking: likeMutation.isPending,
    isDisliking: dislikeMutation.isPending,
    isFavoriting: favoriteMutation.isPending,
  };
}
