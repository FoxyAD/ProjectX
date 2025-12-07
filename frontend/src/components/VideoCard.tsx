/**
 * VideoCard Component
 * 
 * Displays a video thumbnail with metadata and hover preview functionality.
 * Conforms to CODING_STANDARDS.md component structure.
 * 
 * Features:
 * - Hover preview with HLS playback (500ms delay)
 * - Processing/Failed state placeholders
 * - Quality badge display
 * - Duration badge
 * - View count and time ago formatting
 * 
 * @example
 * ```tsx
 * <VideoCard
 *   id="abc-123"
 *   title="Sample Video"
 *   thumbnailUrl="/thumb.jpg"
 *   duration={300}
 *   viewsCount={1000}
 *   createdAt="2024-01-01T00:00:00Z"
 *   hlsUrl="/video.m3u8"
 *   creator="John Doe"
 *   quality="HD"
 *   status="ready"
 * />
 * ```
 */

'use client';
import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { logger } from '@/lib/logger';

/**
 * VideoCard props interface
 */
interface VideoCardProps {
  /** Video unique identifier (UUID) */
  id: string;
  /** Video title (3-200 characters) */
  title: string;
  /** Thumbnail image URL */
  thumbnailUrl: string;
  /** Video duration in seconds */
  duration: number;
  /** Total view count */
  viewsCount: number;
  /** ISO date string of creation */
  createdAt: string;
  /** Optional HLS stream URL for hover preview */
  hlsUrl?: string;
  /** Creator username */
  creator?: string;
  /** Video quality badge (e.g., "HD", "4K") */
  quality?: string;
  /** Video processing status */
  status?: 'processing' | 'ready' | 'failed';
}

export function VideoCard({
  id,
  title,
  thumbnailUrl,
  duration,
  viewsCount,
  createdAt,
  hlsUrl,
  creator,
  quality,
  status = 'ready',
}: VideoCardProps) {
  // Hooks (per CODING_STANDARDS.md order: state, refs, effects)
  const videoRef = useRef<HTMLVideoElement>(null);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Handlers (per CODING_STANDARDS.md order: after hooks, before helpers)
  /**
   * Handle mouse enter event
   * Starts hover preview after 500ms delay using Shaka Player
   */
  const handleMouseEnter = () => {
    if (!hlsUrl || status !== 'ready') return;
    
    setIsHovered(true);
    
    // Start preview after 500ms hover (faster)
    hoverTimerRef.current = setTimeout(async () => {
      if (videoRef.current && hlsUrl) {
        // Use Shaka Player v4.16+ API
        if (typeof window !== 'undefined') {
          const shakaModule = await import('shaka-player/dist/shaka-player.ui');
          const shaka = shakaModule as any;
          
          if (shaka.Player.isBrowserSupported()) {
            // v4.16+ API: Create player without video element, then attach
            const player = new shaka.Player();
            
            try {
              // Attach to video element first (required in v4.16+)
              await player.attach(videoRef.current);
              
              // Configure for fast preview (low buffer, quick start)
              player.configure({
                streaming: {
                  bufferingGoal: 2,
                  rebufferingGoal: 0.5,
                },
                abr: {
                  enabled: true,
                  defaultBandwidthEstimate: 500000, // Start with 480p for preview
                },
              });
              
              await player.load(hlsUrl);
              await videoRef.current.play();
              setIsPlaying(true);
              
              // Store player instance for cleanup
              (videoRef.current as any).__shakaPlayer = player;
            } catch (error) {
              logger.error('Preview load error', error);
              // Cleanup on error
              player.destroy().catch(() => {});
            }
          }
        }
      }
    }, 500);
  };

  /**
   * Handle mouse leave event
   * Stops and cleans up Shaka Player instance
   */
  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsPlaying(false);
    
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
    }
    
    if (videoRef.current) {
      // Cleanup Shaka Player instance if exists
      const player = (videoRef.current as any).__shakaPlayer;
      if (player) {
        player.destroy();
        delete (videoRef.current as any).__shakaPlayer;
      }
      
      videoRef.current.pause();
      videoRef.current.src = '';
    }
  };

  // Render helpers (per CODING_STANDARDS.md order: after handlers)
  /**
   * Format duration from seconds to MM:SS format
   * @param seconds - Duration in seconds
   * @returns Formatted string (e.g., "5:30")
   */
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  /**
   * Format view count with K/M suffixes
   * @param views - Number of views
   * @returns Formatted string (e.g., "1.5K", "2.3M")
   */
  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views.toString();
  };

  const timeAgo = formatDistanceToNow(new Date(createdAt), { addSuffix: true });

  // Effects (cleanup on unmount)
  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  // Show processing placeholder for videos being transcoded
  if (status === 'processing') {
    return (
      <div className="block group cursor-not-allowed opacity-80">
        {/* Processing Placeholder */}
        <div className="relative aspect-video bg-[var(--bg-secondary)] rounded-xl overflow-hidden flex flex-col items-center justify-center">
          {/* Spinner */}
          <div className="w-12 h-12 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin mb-3"></div>
          
          {/* Processing Text */}
          <div className="text-center px-4">
            <p className="text-sm font-semibold text-[var(--text-primary)] mb-1">Processing...</p>
            <p className="text-xs text-[var(--text-secondary)]">Video is being transcoded</p>
          </div>
          
          {/* Processing Badge */}
          <div className="absolute top-2 left-2 px-2 py-1 bg-yellow-500/20 border border-yellow-500/50 text-yellow-500 rounded-md text-xs font-semibold">
            IN PROGRESS
          </div>
        </div>
        
        {/* Title */}
        <h3 className="mt-3 text-sm font-medium line-clamp-2 leading-snug text-[var(--text-secondary)]">
          {title}
        </h3>
        
        {/* Metadata */}
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <span>{creator || 'Unknown'}</span>
          <span>•</span>
          <span>Processing</span>
          <span>•</span>
          <span>{timeAgo}</span>
        </div>
      </div>
    );
  }

  // Show failed placeholder for failed videos
  if (status === 'failed') {
    return (
      <div className="block group cursor-not-allowed opacity-70">
        {/* Failed Placeholder */}
        <div className="relative aspect-video bg-[var(--bg-secondary)] rounded-xl overflow-hidden flex flex-col items-center justify-center">
          {/* Error Icon */}
          <div className="text-red-500 text-5xl mb-3">⚠️</div>
          
          {/* Failed Text */}
          <div className="text-center px-4">
            <p className="text-sm font-semibold text-[var(--text-primary)] mb-1">Processing Failed</p>
            <p className="text-xs text-[var(--text-secondary)]">Unable to transcode video</p>
          </div>
          
          {/* Failed Badge */}
          <div className="absolute top-2 left-2 px-2 py-1 bg-red-500/20 border border-red-500/50 text-red-500 rounded-md text-xs font-semibold">
            FAILED
          </div>
        </div>
        
        {/* Title */}
        <h3 className="mt-3 text-sm font-medium line-clamp-2 leading-snug text-[var(--text-secondary)]">
          {title}
        </h3>
        
        {/* Metadata */}
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <span>{creator || 'Unknown'}</span>
          <span>•</span>
          <span>Failed</span>
          <span>•</span>
          <span>{timeAgo}</span>
        </div>
      </div>
    );
  }

  // Normal ready video card
  return (
    <Link 
      href={`/watch/${id}`} 
      className="block group transition-transform hover:scale-[1.02]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Thumbnail - NO background, NO border */}
      <div className="relative aspect-video bg-[var(--bg-secondary)] rounded-xl overflow-hidden">
        {/* Thumbnail Image */}
        <Image 
          src={thumbnailUrl} 
          alt={title} 
          fill 
          className={`object-cover transition-opacity duration-300 ${isPlaying ? 'opacity-0' : 'opacity-100'}`}
        />
        
        {/* Hover Preview Video */}
        {hlsUrl && (
          <video
            ref={videoRef}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${isPlaying ? 'opacity-100' : 'opacity-0'}`}
            muted
            playsInline
            loop
          />
        )}
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all" />
        
        {/* Quality Badge (top-left) */}
        {quality && (
          <div className="absolute top-2 left-2 px-2 py-1 bg-[var(--accent-primary)] text-black rounded-md text-xs font-bold uppercase">
            {quality}
          </div>
        )}
        
        {/* Duration Badge (bottom-right) */}
        <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-black/85 text-white text-xs font-semibold">
          {formatDuration(duration)}
        </div>
      </div>
      
      {/* Title */}
      <h3 className="mt-3 text-sm font-medium line-clamp-2 leading-snug group-hover:text-[var(--accent-primary)] transition-colors">
        {title}
      </h3>
      
      {/* Metadata */}
      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
        <span className="hover:text-[var(--accent-primary)] transition-colors">
          {creator || 'Unknown'}
        </span>
        <span>•</span>
        <span>{formatViews(viewsCount)} views</span>
        <span>•</span>
        <span>{timeAgo}</span>
      </div>
    </Link>
  );
}
