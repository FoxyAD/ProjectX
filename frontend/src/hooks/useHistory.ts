/**
 * useHistory Hook
 * 
 * Custom hook for managing watch history per CODING_STANDARDS.md
 * Handles tracking video views and fetching history
 * 
 * @example
 * ```tsx
 * const { history, isLoading, trackView, clearHistory } = useHistory();
 * 
 * await trackView('video-id-123', 45); // 45 seconds progress
 * await clearHistory();
 * ```
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { logger } from '@/lib/logger';

const historyLogger = logger.createScoped('useHistory');

interface HistoryItem {
  id: string;
  videoId: string;
  progress: number;
  watchedAt: string;
  video: {
    id: string;
    title: string;
    thumbnailUrl: string;
    duration: number;
    viewsCount: number;
    creator: string;
  };
}

export function useHistory() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();

  // Fetch watch history
  const { data: history = [], isLoading, error } = useQuery<HistoryItem[]>({
    queryKey: ['history'],
    queryFn: async () => {
      historyLogger.debug('Fetching watch history');
      const { data } = await api.get('/users/me/history');
      return data;
    },
    enabled: isAuthenticated,
  });

  // Track video view
  const trackViewMutation = useMutation({
    mutationFn: async ({ videoId, progress }: { videoId: string; progress: number }) => {
      historyLogger.debug('Tracking video view', { videoId, progress });
      await api.post('/users/me/history', { videoId, progress });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
    onError: (error: any) => {
      // Silent fail - history tracking is not critical
      historyLogger.warn('Failed to track view', error);
    },
  });

  // Clear history mutation
  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      historyLogger.warn('Clearing watch history');
      await api.delete('/users/me/history');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      showToast('Watch history cleared', 'success');
    },
    onError: (error: any) => {
      historyLogger.error('Failed to clear history', error);
      showToast('Failed to clear history', 'error');
    },
  });

  // Remove single item from history
  const removeHistoryItemMutation = useMutation({
    mutationFn: async (videoId: string) => {
      historyLogger.debug('Removing from history', { videoId });
      await api.delete(`/users/me/history/${videoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      showToast('Removed from history', 'success');
    },
    onError: (error: any) => {
      historyLogger.error('Failed to remove from history', error);
      showToast('Failed to remove from history', 'error');
    },
  });

  return {
    // Data
    history,
    isLoading,
    error,
    hasHistory: history.length > 0,
    historyCount: history.length,
    
    // Actions
    trackView: (videoId: string, progress: number = 0) => 
      trackViewMutation.mutateAsync({ videoId, progress }),
    clearHistory: () => clearHistoryMutation.mutateAsync(),
    removeFromHistory: (videoId: string) => removeHistoryItemMutation.mutateAsync(videoId),
    
    // Loading states
    isTrackingView: trackViewMutation.isPending,
    isClearingHistory: clearHistoryMutation.isPending,
    isRemovingItem: removeHistoryItemMutation.isPending,
    
    // Helper to get progress for a video
    getProgress: (videoId: string) => {
      const item = history.find(h => h.videoId === videoId);
      return item?.progress || 0;
    },
  };
}
