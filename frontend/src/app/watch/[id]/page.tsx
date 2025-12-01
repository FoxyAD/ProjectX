/**
 * Watch Page
 * 
 * Video watch page with player, metadata, and interactions per design specs.
 * Conforms to CODING_STANDARDS.md page structure.
 * 
 * Features:
 * - HLS video playback (Shaka Player)
 * - Like/Dislike functionality
 * - Favorite button
 * - Share and report actions
 * - Video description (expandable)
 * - Related videos sidebar
 * - Comments section with real-time updates
 * - Watch history tracking
 * - Creator information
 * 
 * Route: /watch/[id]
 * 
 * @example
 * ```
 * URL: /watch/abc-123
 * Params: { id: 'abc-123' }
 * ```
 */

'use client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ShakaPlayer } from '@/components/ShakaPlayer';
import { ThumbsUp, ThumbsDown, Heart, Share2, Flag } from 'lucide-react';
import { CommentList } from '@/components/CommentList';
import ReportModal from '@/components/ReportModal';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';

export default function WatchPage() {
  const params = useParams();
  const videoId = params.id as string;
  const { isAuthenticated, user } = useAuthStore();
  
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const { data: video, isLoading } = useQuery({
    queryKey: ['video', videoId],
    queryFn: async () => {
      const { data } = await api.get(`/videos/${videoId}`);
      return data;
    },
  });

  // Track view on mount (once) - works for both guests and authenticated users
  useEffect(() => {
    if (videoId) {
      // Track view for everyone (increments view count)
      api.post(`/videos/${videoId}/view`)
        .catch(() => {}); // Silent fail - tracking not critical
      
      // Also track in history for authenticated users
      if (isAuthenticated) {
        api.post(`/users/me/history`, { videoId, progress: 0 })
          .catch(() => {}); // Silent fail - history not critical
      }
    }
  }, [videoId, isAuthenticated]);

  // Initialize likes/favorites state from video data
  useEffect(() => {
    if (video) {
      setLikesCount(video.likesCount || 0);
      // Use real user status from backend API
      setIsLiked(video.userHasLiked || false);
      setIsFavorited(video.userHasFavorited || false);
    }
  }, [video]);

  const { data: related = [] } = useQuery({
    queryKey: ['related', videoId],
    queryFn: async () => {
      const { data } = await api.get(`/videos/${videoId}/related`, {
        params: { limit: 12 }
      });
      return data;
    },
    enabled: !!videoId,
  });

  // Like mutation
  const likeMutation = useMutation({
    mutationFn: async () => {
      if (isLiked) {
        await api.delete(`/videos/${videoId}/like`);
      } else {
        await api.post(`/videos/${videoId}/like`);
      }
    },
    onSuccess: () => {
      setIsLiked(!isLiked);
      setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
      if (isDisliked) setIsDisliked(false);
    },
  });

  // Dislike mutation
  const dislikeMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/videos/${videoId}/dislike`);
    },
    onSuccess: () => {
      setIsDisliked(!isDisliked);
      if (isLiked) {
        setIsLiked(false);
        setLikesCount(prev => prev - 1);
      }
    },
  });

  // Favorite mutation
  const favoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorited) {
        await api.delete(`/users/me/favorites/${videoId}`);
      } else {
        await api.post(`/users/me/favorites/${videoId}`);
      }
    },
    onSuccess: () => {
      setIsFavorited(!isFavorited);
    },
  });

  const handleLike = () => {
    if (!isAuthenticated) {
      showToast.info('Please login to like videos');
      return;
    }
    likeMutation.mutate();
  };

  const handleDislike = () => {
    if (!isAuthenticated) {
      showToast.info('Please login to dislike videos');
      return;
    }
    dislikeMutation.mutate();
  };

  const handleFavorite = () => {
    if (!isAuthenticated) {
      showToast.info('Please login to add favorites');
      return;
    }
    favoriteMutation.mutate();
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      // Native share API (mobile/modern browsers)
      navigator.share({
        title: video.title,
        text: `Watch ${video.title} on Velled`,
        url: url,
      }).catch(() => {
        // Fallback to clipboard
        copyToClipboard(url);
      });
    } else {
      // Fallback to clipboard
      copyToClipboard(url);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      showToast.success('Link copied to clipboard!');
    }).catch(() => {
      showToast.error('Failed to copy link');
    });
  };

  if (isLoading) {
    return (
      <div className="px-6 py-6">
        <div className="animate-pulse">
          <div className="aspect-video bg-[var(--bg-secondary)] rounded-xl mb-6" />
          <div className="h-8 bg-[var(--bg-secondary)] rounded w-3/4 mb-4" />
          <div className="h-4 bg-[var(--bg-secondary)] rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-[var(--text-secondary)]">Video not found</p>
      </div>
    );
  }

  return (
    <div className="px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Video Section - 75% */}
        <div className="lg:w-[75%]">
          {/* Video Player or Processing Message */}
          <div className="rounded-xl overflow-hidden mb-4 bg-black">
            {video.status === 'processing' ? (
              <div className="aspect-video flex flex-col items-center justify-center bg-[var(--bg-secondary)]">
                <div className="w-16 h-16 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin mb-4"></div>
                <h3 className="text-xl font-semibold mb-2">Video is being processed</h3>
                <p className="text-[var(--text-secondary)] text-center max-w-md px-4">
                  Your video is being transcoded to HLS format with multiple quality options.
                  This usually takes a few minutes. Please refresh the page to check the status.
                </p>
              </div>
            ) : video.status === 'failed' ? (
              <div className="aspect-video flex flex-col items-center justify-center bg-[var(--bg-secondary)]">
                <div className="text-red-500 text-6xl mb-4">⚠️</div>
                <h3 className="text-xl font-semibold mb-2">Processing Failed</h3>
                <p className="text-[var(--text-secondary)]">
                  Something went wrong while processing this video.
                </p>
              </div>
            ) : (
              <ShakaPlayer src={video.hlsUrl} poster={video.thumbnailUrl} />
            )}
          </div>

          {/* Video Title */}
          <h1 className="text-2xl font-bold mb-4">{video.title}</h1>

          {/* Creator & Stats + Actions */}
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-[var(--bg-hover)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-dark)] rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-black">{(video.creator || 'U').charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <p className="text-sm font-semibold">{video.creator || 'Unknown'}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {video.viewsCount?.toLocaleString() || 0} views • {new Date(video.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Like Button */}
              <button
                onClick={handleLike}
                disabled={likeMutation.isPending}
                className={`flex items-center gap-2 h-10 px-4 border rounded-lg text-sm font-medium transition-all ${
                  isLiked
                    ? 'bg-[rgba(34,211,238,0.15)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-secondary)] border-[var(--bg-hover)] hover:bg-[var(--bg-hover)] hover:border-[var(--accent-primary)]'
                }`}
              >
                <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-[var(--accent-primary)]' : ''}`} />
                <span>{likesCount}</span>
              </button>
              
              {/* Dislike Button */}
              <button
                onClick={handleDislike}
                disabled={dislikeMutation.isPending}
                className={`flex items-center gap-2 h-10 px-4 border rounded-lg text-sm font-medium transition-all ${
                  isDisliked
                    ? 'bg-[rgba(34,211,238,0.15)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-secondary)] border-[var(--bg-hover)] hover:bg-[var(--bg-hover)] hover:border-[var(--accent-primary)]'
                }`}
              >
                <ThumbsDown className={`w-4 h-4 ${isDisliked ? 'fill-[var(--accent-primary)]' : ''}`} />
              </button>
              
              {/* Favorite Button */}
              <button
                onClick={handleFavorite}
                disabled={favoriteMutation.isPending}
                className={`flex items-center gap-2 h-10 px-4 border rounded-lg text-sm font-medium transition-all ${
                  isFavorited
                    ? 'bg-[rgba(34,211,238,0.15)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-secondary)] border-[var(--bg-hover)] hover:bg-[var(--bg-hover)] hover:border-[var(--accent-primary)]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-[var(--accent-primary)]' : ''}`} />
                <span className="hidden sm:inline">{isFavorited ? 'Saved' : 'Save'}</span>
              </button>
              
              {/* Share Button */}
              <button 
                onClick={handleShare}
                className="flex items-center gap-2 h-10 px-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] hover:border-[var(--accent-primary)] rounded-lg text-sm font-medium transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Share</span>
              </button>
              
              {/* Report Button */}
              <button 
                onClick={() => setIsReportModalOpen(true)}
                className="flex items-center gap-2 h-10 px-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] hover:border-[var(--accent-primary)] rounded-lg text-sm font-medium transition-all"
              >
                <Flag className="w-4 h-4" />
                <span className="hidden sm:inline">Report</span>
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-5 mb-6 hover:border-[var(--bg-elevated)] transition-colors">
            <h2 className="text-lg font-bold mb-2">Description</h2>
            <p className={`text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap ${!descriptionExpanded ? 'line-clamp-3' : ''}`}>
              {video.description || 'No description available'}
            </p>
            {video.description && video.description.length > 150 && (
              <button
                onClick={() => setDescriptionExpanded(!descriptionExpanded)}
                className="mt-3 text-sm font-semibold text-[var(--accent-primary)] hover:text-[var(--accent-hover)] transition-colors"
              >
                {descriptionExpanded ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>

          {/* Tags Section (Phase 5.2) */}
          {video.tags && video.tags.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-[var(--text-secondary)] mb-3">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {video.tags.map((tag: any) => (
                  <Link
                    key={tag.id}
                    href={`/tags/${tag.slug}`}
                    className="px-4 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] hover:border-[var(--accent-primary)] rounded-full text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-all duration-100"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Comments Section */}
          <div className="mt-8">
            <CommentList videoId={videoId} currentUserId={user?.id} />
          </div>
        </div>

        {/* Related Videos Sidebar - 25% */}
        <div className="lg:w-[25%]">
          <div className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:z-10">
            <h2 className="text-lg font-bold mb-4 px-2">Related Videos</h2>
            <div className="flex flex-col gap-3">
              {related.map((v: any) => {
                // Show processing placeholder for videos being transcoded
                if (v.status === 'processing') {
                  return (
                    <div
                      key={v.id}
                      className="flex gap-3 p-2 rounded-lg cursor-not-allowed opacity-70"
                    >
                      <div className="relative w-[168px] flex-shrink-0 aspect-video bg-[var(--bg-secondary)] rounded-lg overflow-hidden flex items-center justify-center">
                        {/* Mini Spinner */}
                        <div className="w-8 h-8 border-3 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin"></div>
                        {/* Processing Badge */}
                        <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-yellow-500/20 border border-yellow-500/50 text-yellow-500 rounded text-[10px] font-semibold">
                          PROCESSING
                        </div>
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <h3 className="text-sm font-medium line-clamp-2 leading-snug text-[var(--text-secondary)]">{v.title}</h3>
                        <p className="text-xs text-[var(--text-muted)]">{v.creator || 'Unknown'}</p>
                        <p className="text-xs text-[var(--text-muted)]">Processing...</p>
                      </div>
                    </div>
                  );
                }

                // Show failed placeholder for failed videos
                if (v.status === 'failed') {
                  return (
                    <div
                      key={v.id}
                      className="flex gap-3 p-2 rounded-lg cursor-not-allowed opacity-60"
                    >
                      <div className="relative w-[168px] flex-shrink-0 aspect-video bg-[var(--bg-secondary)] rounded-lg overflow-hidden flex items-center justify-center">
                        {/* Error Icon */}
                        <div className="text-red-500 text-2xl">⚠️</div>
                        {/* Failed Badge */}
                        <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-red-500/20 border border-red-500/50 text-red-500 rounded text-[10px] font-semibold">
                          FAILED
                        </div>
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <h3 className="text-sm font-medium line-clamp-2 leading-snug text-[var(--text-secondary)]">{v.title}</h3>
                        <p className="text-xs text-[var(--text-muted)]">{v.creator || 'Unknown'}</p>
                        <p className="text-xs text-red-500">Failed</p>
                      </div>
                    </div>
                  );
                }

                // Normal ready video
                return (
                  <Link
                    key={v.id}
                    href={`/watch/${v.id}`}
                    className="flex gap-3 p-2 rounded-lg hover:bg-[var(--bg-hover)] transition-all cursor-pointer"
                  >
                    <div className="relative w-[168px] flex-shrink-0 aspect-video bg-[var(--bg-secondary)] rounded-lg overflow-hidden">
                      <img src={v.thumbnailUrl} alt={v.title} className="w-full h-full object-cover" />
                      <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/85 text-white text-[11px] font-semibold">
                        {Math.floor(v.duration / 60)}:{(v.duration % 60).toString().padStart(2, '0')}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <h3 className="text-sm font-medium line-clamp-2 leading-snug">{v.title}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">{v.creator || 'Unknown'}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {v.viewsCount?.toLocaleString() || 0} views
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        videoId={videoId}
        videoTitle={video?.title || ''}
      />
    </div>
  );
}
