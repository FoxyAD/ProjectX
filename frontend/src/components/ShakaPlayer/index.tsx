'use client';
import React from 'react';
import { useShaka } from './useShaka';
import { PlayerContainer } from './PlayerContainer';
import { ErrorState } from './ErrorState';
import type { ShakaPlayerProps } from './types';

/**
 * Shaka Player Component - Main Entry Point
 * 
 * Architecture:
 * - index.tsx: Main component and composition
 * - useShaka.ts: Player initialization and lifecycle hook
 * - PlayerContainer.tsx: Layout and video element
 * - ErrorState.tsx: Error handling UI
 * - types.ts: TypeScript interfaces
 * 
 * Design specs: /docs/design/02-WATCH-PAGE.md lines 73-114
 */
export function ShakaPlayer({ 
  src, 
  poster, 
  autoplay = false,
  onReady,
  onError,
}: ShakaPlayerProps) {
  const { videoRef, containerRef, isReady, error } = useShaka(src, poster);

  // Handle callbacks
  React.useEffect(() => {
    if (isReady && onReady) {
      onReady();
    }
  }, [isReady, onReady]);

  React.useEffect(() => {
    if (error && onError) {
      onError(error);
    }
  }, [error, onError]);

  // Show error state if failed
  if (error) {
    return <ErrorState error={error} onRetry={() => window.location.reload()} />;
  }

  // Render player container
  return (
    <PlayerContainer
      containerRef={containerRef}
      videoRef={videoRef}
      poster={poster}
    />
  );
}

// Export types and hooks for advanced usage
export * from './types';
export { useShaka } from './useShaka';
