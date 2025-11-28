/**
 * useFavorites Hook
 * 
 * Custom hook for managing user favorites per CODING_STANDARDS.md
 * Handles fetching user's favorite videos
 * 
 * @example
 * ```tsx
 * const { favorites, isLoading, addFavorite, removeFavorite } = useFavorites();
 * 
 * await addFavorite('video-id-123');
 * await removeFavorite('video-id-456');
 * ```
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { logger } from '@/lib/logger';

const favoritesLogger = logger.createScoped('useFavorites');

interface FavoriteVideo {
  id: string;
  title: string;
  thumbnailUrl: string;
  duration: number;
  viewsCount: number;
  createdAt: string;
  creator: string;
}

export function useFavorites() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();

  // Fetch user favorites
  const { data: favorites = [], isLoading, error } = useQuery<FavoriteVideo[]>({
    queryKey: ['favorites'],
    queryFn: async () => {
      favoritesLogger.debug('Fetching user favorites');
      const { data } = await api.get('/users/me/favorites');
      return data;
    },
    enabled: isAuthenticated,
  });

  // Add to favorites
  const addFavoriteMutation = useMutation({
    mutationFn: async (videoId: string) => {
      favoritesLogger.info('Adding to favorites', { videoId });
      await api.post(`/users/me/favorites/${videoId}`);
    },
    onSuccess: (_data, videoId) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      queryClient.invalidateQueries({ queryKey: ['video', videoId] });
      showToast('Added to favorites!', 'success');
    },
    onError: (error: any, videoId) => {
      favoritesLogger.error('Failed to add favorite', error, { videoId });
      const message = error.response?.data?.message || 'Failed to add to favorites';
      showToast(message, 'error');
    },
  });

  // Remove from favorites
  const removeFavoriteMutation = useMutation({
    mutationFn: async (videoId: string) => {
      favoritesLogger.info('Removing from favorites', { videoId });
      await api.delete(`/users/me/favorites/${videoId}`);
    },
    onSuccess: (_data, videoId) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      queryClient.invalidateQueries({ queryKey: ['video', videoId] });
      showToast('Removed from favorites', 'success');
    },
    onError: (error: any, videoId) => {
      favoritesLogger.error('Failed to remove favorite', error, { videoId });
      const message = error.response?.data?.message || 'Failed to remove from favorites';
      showToast(message, 'error');
    },
  });

  return {
    // Data
    favorites,
    isLoading,
    error,
    hasFavorites: favorites.length > 0,
    favoritesCount: favorites.length,
    
    // Actions
    addFavorite: (videoId: string) => addFavoriteMutation.mutateAsync(videoId),
    removeFavorite: (videoId: string) => removeFavoriteMutation.mutateAsync(videoId),
    
    // Loading states
    isAddingFavorite: addFavoriteMutation.isPending,
    isRemovingFavorite: removeFavoriteMutation.isPending,
    
    // Helper to check if video is favorited
    isFavorited: (videoId: string) => favorites.some(fav => fav.id === videoId),
  };
}
