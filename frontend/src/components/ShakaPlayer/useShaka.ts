import { useEffect, useRef, useState } from 'react';
import type { ShakaPlayerConfig, ShakaUIConfig } from './types';

/**
 * Custom hook for Shaka Player initialization and management
 * Handles dynamic imports, player lifecycle, and configuration
 */
export function useShaka(src: string, poster?: string) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const uiRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    // Client-side only
    if (typeof window === 'undefined') return;
    if (!videoRef.current || !containerRef.current) return;

    let mounted = true;
    
    // Clear stale quality preference if it's too old (> 24 hours)
    const qualityTimestamp = localStorage.getItem('preferred_video_quality_timestamp');
    if (qualityTimestamp) {
      const age = Date.now() - parseInt(qualityTimestamp);
      if (age > 24 * 60 * 60 * 1000) { // 24 hours
        localStorage.removeItem('preferred_video_quality');
        localStorage.removeItem('preferred_video_quality_timestamp');
      }
    }

    // Player Configuration (Design docs lines 83-87)
    // CRITICAL: Aggressive ABR for slow servers
    const playerConfig: ShakaPlayerConfig = {
      streaming: {
        bufferingGoal: 10,        // Only 10 seconds buffering (faster start)
        rebufferingGoal: 1,       // 1 second rebuffering (quick recovery)
        bufferBehind: 30,         // Keep 30 seconds behind
        alwaysStreamText: false,
        retryParameters: {
          maxAttempts: 2,         // Fail fast
          baseDelay: 500,         // 500ms between retries
          backoffFactor: 1.5,
          fuzzFactor: 0.5,
        },
      },
      abr: {
        enabled: true,
        switchInterval: 0.5,              // Check every 0.5 seconds (very aggressive!)
        bandwidthUpgradeTarget: 0.9,      // Only upgrade at 90% bandwidth
        bandwidthDowngradeTarget: 0.6,    // Downgrade at 60% (very aggressive!)
        defaultBandwidthEstimate: 1000000, // 1 Mbps initial (start LOW, upgrade if fast)
        restrictions: {
          minHeight: 360,         // Minimum 360p
          maxHeight: 1080,        // Maximum 1080p
        },
      },
    };

    // UI Configuration (Design docs lines 89-113)
    const uiConfig: ShakaUIConfig = {
      controlPanelElements: [
        'play_pause',           // Play/Pause button
        'time_and_duration',    // Time display
        'spacer',               // Flexible space
        'mute',                 // Mute button
        'volume',               // Volume slider
        'fullscreen',           // Fullscreen toggle
        'overflow_menu',        // Settings menu
      ],
      overflowMenuButtons: [
        'quality',              // Resolution selector
        'playback_rate',        // Playback speed
      ],
      addSeekBar: true,
      addBigPlayButton: true,
      seekBarColors: {
        base: 'rgba(255,255,255,0.3)',
        buffered: 'rgba(255,255,255,0.5)',
        played: '#22D3EE',      // var(--accent-primary) - Bright Cyan
      },
    };

    // Dynamic import and initialization
    // Note: CSS imports are handled by Next.js automatically
    import('shaka-player/dist/shaka-player.ui').then((shaka) => {
      if (!mounted || !videoRef.current || !containerRef.current) return;

      // Check browser support
      const shakaLib = shaka as any;
      if (!shakaLib.Player.isBrowserSupported()) {
        const err = new Error('Browser not supported for Shaka Player');
        setError(err);
        return;
      }

      (async () => {
        try {
          const video = videoRef.current;
          const container = containerRef.current;
          
          if (!video || !container) return;

          // CRITICAL: Remove any existing controls first
          video.controls = false;
          video.removeAttribute('controls');

          // Initialize player (v4.16+ API - no video element in constructor)
          const player = new shakaLib.Player();
          playerRef.current = player;

          // Attach player to video element first
          await player.attach(video);

          if (!mounted) return;
          
          // Configure player
          player.configure(playerConfig);

          // CRITICAL: Clear ALL existing UI elements before creating new one
          const existingUIs = container.querySelectorAll('.shaka-video-container');
          existingUIs.forEach((el) => {
            if (el !== video.parentElement) {
              el.remove();
            }
          });
          
          // Also clear any duplicate controls
          const existingControls = container.querySelectorAll('.shaka-controls-container');
          if (existingControls.length > 0) {
            existingControls.forEach((el) => el.remove());
          }

          // Initialize UI overlay (ONCE!)
          const ui = new shakaLib.ui.Overlay(player, container, video);
          uiRef.current = ui;

          // Configure UI (remove invalid 'language' key for v4.10+)
          ui.configure(uiConfig);

          // Load video
          await player.load(src);

          if (!mounted) return;
          
          setIsReady(true);
          
          // Restore user's preferred quality from localStorage
          const savedQuality = localStorage.getItem('preferred_video_quality');
          if (savedQuality) {
            try {
              const height = parseInt(savedQuality);
              const tracks = player.getVariantTracks();
              const preferredTrack = tracks.find((t: any) => t.height === height);
              if (preferredTrack) {
                // Disable ABR when manually selecting a quality
                player.configure({ abr: { enabled: false } });
                player.selectVariantTrack(preferredTrack, true);
              }
            } catch (e) {
              // Silent fail - quality preference not critical
            }
          }

          // Monitor ABR state changes to detect Auto/Manual switching
          let lastAbrState = player.getConfiguration().abr.enabled;
          
          // Check ABR state every 500ms to detect UI changes
          const checkAbrState = setInterval(() => {
            if (!mounted || !player) {
              clearInterval(checkAbrState);
              return;
            }
            
            const currentAbrState = player.getConfiguration().abr.enabled;
            const tracks = player.getVariantTracks();
            const activeTrack = tracks.find((t: any) => t.active);
            
            // ABR state changed
            if (currentAbrState !== lastAbrState) {
              lastAbrState = currentAbrState;
              
              if (currentAbrState) {
                // Switched to Auto mode - FORCE IMMEDIATE UPGRADE TO HIGHEST QUALITY
                localStorage.removeItem('preferred_video_quality');
                
                // Find highest quality track and select it immediately
                const sortedTracks = tracks.sort((a: any, b: any) => b.height - a.height);
                if (sortedTracks.length > 0 && sortedTracks[0]) {
                  // Select highest quality immediately, then let ABR take over
                  player.selectVariantTrack(sortedTracks[0], false);
                  // Re-enable ABR after forcing the upgrade
                  setTimeout(() => {
                    player.configure({ abr: { enabled: true } });
                  }, 100);
                }
              } else if (activeTrack && activeTrack.height) {
                // Switched to Manual mode
                localStorage.setItem('preferred_video_quality', activeTrack.height.toString());
                localStorage.setItem('preferred_video_quality_timestamp', Date.now().toString());
              }
            } else if (!currentAbrState && activeTrack && activeTrack.height) {
              // Manual mode and track changed
              const savedQuality = localStorage.getItem('preferred_video_quality');
              if (savedQuality !== activeTrack.height.toString()) {
                localStorage.setItem('preferred_video_quality', activeTrack.height.toString());
                localStorage.setItem('preferred_video_quality_timestamp', Date.now().toString());
              }
            }
          }, 500);

          // Hide big play button after first play (YouTube behavior)
          const hideBigPlayButton = () => {
            const bigPlayButton = container.querySelector('.shaka-play-button');
            if (bigPlayButton) {
              (bigPlayButton as HTMLElement).style.display = 'none';
            }
            video.removeEventListener('play', hideBigPlayButton);
          };
          video.addEventListener('play', hideBigPlayButton);
        } catch (err: any) {
          setError(err);
        }
      })();
    }); // Close .then() from dynamic import

    // Cleanup
    return () => {
      mounted = false;
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
      if (uiRef.current) {
        uiRef.current = null;
      }
    };
  }, [src]);

  return {
    videoRef,
    containerRef,
    isReady,
    error,
    player: playerRef.current,
    ui: uiRef.current,
  };
}
