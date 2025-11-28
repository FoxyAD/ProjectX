'use client';
import React from 'react';

interface ErrorStateProps {
  error: any;
  onRetry?: () => void;
}

/**
 * Error State Component
 * Shows error message when video fails to load
 */
export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4 flex items-center justify-center">
      <div className="text-center px-8 py-12">
        <div className="text-red-500 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Video Load Error</h3>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          {error?.message || 'Failed to load video'}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg text-sm font-medium hover:bg-[var(--accent-hover)] transition"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
