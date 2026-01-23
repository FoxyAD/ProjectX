/**
 * Video Management Advanced Component
 * Search, filters, bulk actions, preview
 */

import { useState, useRef, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, Trash2, Check, X, Search, Play, AlertTriangle, Filter, Shield, RefreshCw, Scissors } from 'lucide-react';
import dynamic from 'next/dynamic';

const ShakaPlayer = dynamic(() => import('../ShakaPlayer').then(mod => mod.ShakaPlayer), {
  ssr: false,
  loading: () => (
    <div className="aspect-video bg-[var(--bg-hover)] rounded-lg flex items-center justify-center">
      <p className="text-[var(--text-secondary)]">Loading player...</p>
    </div>
  ),
});
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';

interface Video {
  id: string;
  title: string;
  description: string;
  status: 'processing' | 'ready' | 'failed';
  duration: number;
  hlsUrl: string;
  thumbnailUrl: string;
  contentRating: string;
  nsfwScore: number | null;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
  uploaderUsername: string;
  uploaderDisplayName: string;
  categoryName: string | null;
  likesCount: number;
  dislikesCount: number;
  commentsCount: number;
}

export function VideoManagementAdvanced() {
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'processing' | 'ready' | 'failed'>('ALL');
  const [selectedVideos, setSelectedVideos] = useState<Set<string>>(new Set());
  const [previewVideo, setPreviewVideo] = useState<Video | null>(null);

  // Fetch videos
  const { data: videosData, isLoading, isError } = useQuery({
    queryKey: ['admin', 'videos', 'advanced'],
    queryFn: async () => {
      const { data } = await api.get('/admin/videos', {
        params: { limit: 100, offset: 0 },
      });
      return data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });

  // Deduplicate videos by ID (fix duplicate key error)
  const videos: Video[] = useMemo(() => {
    const rawVideos = videosData?.videos || [];
    const uniqueVideosMap = new Map<string, Video>();
    rawVideos.forEach((video: Video) => {
      uniqueVideosMap.set(video.id, video);
    });
    return Array.from(uniqueVideosMap.values());
  }, [videosData]);

  // Filter videos
  const filteredVideos = videos.filter((video) => {
    const matchesSearch =
      searchQuery === '' ||
      video.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || video.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.delete(`/videos/${videoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'videos', 'advanced'] });
    },
  });

  // NSFW detection mutation
  const nsfwMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.post(`/videos/${videoId}/detect-nsfw`);
    },
    onSuccess: () => {
      showToast.success('NSFW detection started successfully!');
    },
    onError: () => {
      showToast.error('Failed to start NSFW detection');
    },
  });

  // Transcode mutation
  const transcodeMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.post(`/videos/${videoId}/transcode`, {});
    },
    onSuccess: () => {
      showToast.success('Transcode job created successfully!');
      queryClient.invalidateQueries({ queryKey: ['admin', 'videos', 'advanced'] });
    },
    onError: () => {
      showToast.error('Failed to create transcode job');
    },
  });

  // Intro/Outro detection mutation
  const introOutroMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.post(`/videos/${videoId}/detect-intro-outro`);
    },
    onSuccess: () => {
      showToast.success('Intro/outro detection started successfully!');
    },
    onError: () => {
      showToast.error('Failed to start intro/outro detection');
    },
  });

  // Bulk delete mutation
  const bulkDeleteMutation = useMutation({
    mutationFn: async (videoIds: string[]) => {
      await Promise.all(videoIds.map((id) => api.delete(`/videos/${id}`)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'videos'] });
      setSelectedVideos(new Set());
    },
  });

  const handleSelectVideo = (videoId: string) => {
    const newSelected = new Set(selectedVideos);
    if (newSelected.has(videoId)) {
      newSelected.delete(videoId);
    } else {
      newSelected.add(videoId);
    }
    setSelectedVideos(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedVideos.size === filteredVideos.length) {
      setSelectedVideos(new Set());
    } else {
      setSelectedVideos(new Set(filteredVideos.map((v) => v.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedVideos.size === 0) return;
    const confirmed = await confirm({
      title: 'Delete Videos',
      message: `Delete ${selectedVideos.size} videos? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      bulkDeleteMutation.mutate(Array.from(selectedVideos));
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    const confirmed = await confirm({
      title: 'Delete Video',
      message: 'Delete this video? This action cannot be undone.',
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      deleteMutation.mutate(videoId);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'READY':
        return 'bg-green-500/10 text-green-500';
      case 'PROCESSING':
        return 'bg-yellow-500/10 text-yellow-500';
      case 'FAILED':
        return 'bg-red-500/10 text-red-500';
      default:
        return 'bg-gray-500/10 text-gray-500';
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            placeholder="Search videos by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[var(--text-secondary)]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
          >
            <option value="ALL">All Status</option>
            <option value="ready">Ready</option>
            <option value="processing">Processing</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedVideos.size > 0 && (
        <div className="flex items-center justify-between p-4 bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)] rounded-lg">
          <span className="text-sm font-medium">
            {selectedVideos.size} video{selectedVideos.size > 1 ? 's' : ''} selected
          </span>
          <button
            onClick={handleBulkDelete}
            disabled={bulkDeleteMutation.isPending}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Selected</span>
          </button>
        </div>
      )}

      {/* Results Count */}
      <div className="text-sm text-[var(--text-secondary)]">
        Showing {filteredVideos.length} of {videos.length} videos
      </div>

      {/* Videos Grid */}
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            No videos found
          </div>
        ) : (
          <div className="p-4">
            {/* Select All */}
            <div className="mb-4 flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedVideos.size === filteredVideos.length}
                onChange={handleSelectAll}
                className="w-4 h-4"
              />
              <span className="text-sm">Select All</span>
            </div>

            {/* Video Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredVideos.map((video) => (
                <div
                  key={video.id}
                  className="bg-[var(--bg-primary)] rounded-lg overflow-hidden border border-[var(--bg-hover)] hover:border-[var(--accent-primary)] transition-colors"
                >
                  {/* Checkbox */}
                  <div className="p-2">
                    <input
                      type="checkbox"
                      checked={selectedVideos.has(video.id)}
                      onChange={() => handleSelectVideo(video.id)}
                      className="w-4 h-4"
                    />
                  </div>

                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-[var(--bg-hover)]">
                    <img
                      src={video.thumbnailUrl || '/placeholder.jpg'}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 rounded text-xs">
                      {formatDuration(video.duration)}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <h3 className="text-sm font-medium mb-2 line-clamp-2">
                      {video.title}
                    </h3>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(video.status)}`}>
                        {video.status}
                      </span>
                      {video.categoryName && (
                        <span className="text-xs text-[var(--text-secondary)]">
                          {video.categoryName}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] mb-3">
                      {video.viewsCount} views • {new Date(video.createdAt).toLocaleDateString()}
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setPreviewVideo(video)}
                          className="flex-1 px-3 py-2 bg-[var(--bg-hover)] hover:bg-[var(--accent-primary)] hover:text-white rounded text-xs transition-colors flex items-center justify-center gap-2"
                        >
                          <Eye className="w-3 h-3" />
                          Preview
                        </button>
                        <button
                          onClick={() => handleDeleteVideo(video.id)}
                          disabled={deleteMutation.isPending}
                          className="px-3 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded text-xs transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      
                      {/* Show advanced actions ONLY for videos that need processing */}
                      {(video.status === 'processing' || video.status === 'failed') && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => nsfwMutation.mutate(video.id)}
                            disabled={nsfwMutation.isPending}
                            title="Detect NSFW Content"
                            className="flex-1 px-2 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-500 rounded text-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                          >
                            <Shield className="w-3 h-3" />
                            NSFW
                          </button>
                          <button
                            onClick={() => transcodeMutation.mutate(video.id)}
                            disabled={transcodeMutation.isPending}
                            title="Re-trigger Transcode"
                            className="flex-1 px-2 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 rounded text-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Retry
                          </button>
                          <button
                            onClick={() => introOutroMutation.mutate(video.id)}
                            disabled={introOutroMutation.isPending}
                            title="Detect Intro/Outro"
                            className="flex-1 px-2 py-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded text-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                          >
                            <Scissors className="w-3 h-3" />
                            I/O
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewVideo && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setPreviewVideo(null)}
        >
          <div
            className="bg-[var(--bg-secondary)] rounded-xl p-6 max-w-4xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{previewVideo.title}</h2>
              <button
                onClick={() => setPreviewVideo(null)}
                className="p-2 hover:bg-[var(--bg-hover)] rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* Video Player */}
            <div className="aspect-video bg-black rounded-lg mb-4 overflow-hidden">
              {previewVideo.hlsUrl && previewVideo.status === 'ready' ? (
                <ShakaPlayer
                  src={previewVideo.hlsUrl}
                  poster={previewVideo.thumbnailUrl || undefined}
                  autoplay={false}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--bg-hover)]">
                  <Play className="w-16 h-16 text-[var(--text-secondary)] mb-2" />
                  <p className="text-[var(--text-secondary)]">
                    {previewVideo.status === 'processing' ? 'Video is processing...' :
                     previewVideo.status === 'failed' ? 'Video processing failed' :
                     'Video not available'}
                  </p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-[var(--text-secondary)]">Status:</span>
                <span className={`ml-2 px-2 py-1 rounded text-xs ${getStatusColor(previewVideo.status)}`}>
                  {previewVideo.status}
                </span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Duration:</span>
                <span className="ml-2">{formatDuration(previewVideo.duration)}</span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Views:</span>
                <span className="ml-2">{previewVideo.viewsCount}</span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Category:</span>
                <span className="ml-2">{previewVideo.categoryName || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
