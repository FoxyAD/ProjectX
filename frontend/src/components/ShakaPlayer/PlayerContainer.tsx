'use client';
import React from 'react';

interface PlayerContainerProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  poster?: string;
  children?: React.ReactNode;
}

/**
 * Player Container Component
 * Handles layout and styling per design specs (lines 76-81)
 */
export function PlayerContainer({ 
  containerRef, 
  videoRef, 
  poster,
  children 
}: PlayerContainerProps) {
  return (
    <div 
      ref={containerRef}
      className="aspect-video bg-black rounded-lg overflow-hidden mb-4 relative"
      data-shaka-player-container
      style={{
        width: '100%',
        position: 'relative',
      }}
    >
      <video
        ref={videoRef}
        className="w-full h-full"
        poster={poster}
        crossOrigin="anonymous"
        playsInline
        style={{ display: 'block' }}
      />
      {children}
    </div>
  );
}
