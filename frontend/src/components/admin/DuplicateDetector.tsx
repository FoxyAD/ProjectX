/**
 * Duplicate Detector Component
 * Admin tool to check for duplicate videos
 */

'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Search, AlertCircle, CheckCircle2, FileVideo } from 'lucide-react';
import { showToast } from '@/lib/toast';
import api from '@/lib/api';

interface DuplicateResult {
  isDuplicate: boolean;
  matchedVideos?: Array<{
    id: string;
    title: string;
    thumbnailUrl: string;
    similarity: number;
  }>;
  message?: string;
}

export default function DuplicateDetector() {
  const [videoPath, setVideoPath] = useState('');
  const [result, setResult] = useState<DuplicateResult | null>(null);

  const checkDuplicateMutation = useMutation({
    mutationFn: async (path: string) => {
      const { data } = await api.post('/videos/check-duplicate', {
        videoPath: path,
      });
      return data;
    },
    onSuccess: (data) => {
      setResult(data);
    },
    onError: () => {
      setResult({
        isDuplicate: false,
        message: 'Failed to check for duplicates. Please try again.',
      });
    },
  });

  const handleCheck = () => {
    if (!videoPath.trim()) {
      showToast.error('Please enter a video path');
      return;
    }
    setResult(null);
    checkDuplicateMutation.mutate(videoPath);
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">Check for Duplicate Videos</h2>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          Enter a video file path to check if it's a duplicate of existing videos in the system.
        </p>

        <div className="flex gap-3">
          <div className="flex-1 relative">
            <FileVideo className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={videoPath}
              onChange={(e) => setVideoPath(e.target.value)}
              placeholder="e.g., uploads/video-123.mp4"
              className="w-full pl-10 pr-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
          <button
            onClick={handleCheck}
            disabled={checkDuplicateMutation.isPending}
            className="px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {checkDuplicateMutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Checking...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                Check Duplicate
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <div className="flex items-start gap-4 mb-4">
            {result.isDuplicate ? (
              <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
            )}
            <div>
              <h3 className="text-lg font-semibold mb-2">
                {result.isDuplicate ? 'Duplicate Found!' : 'No Duplicates Found'}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {result.message || (result.isDuplicate
                  ? 'This video matches existing videos in the database.'
                  : 'This video appears to be unique.')}
              </p>
            </div>
          </div>

          {/* Matched Videos */}
          {result.matchedVideos && result.matchedVideos.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-3">Matched Videos ({result.matchedVideos.length})</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.matchedVideos.map((video) => (
                  <div
                    key={video.id}
                    className="bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg overflow-hidden hover:border-[var(--accent-primary)] transition-colors"
                  >
                    <div className="aspect-video bg-[var(--bg-hover)] relative">
                      <img
                        src={video.thumbnailUrl || '/placeholder.jpg'}
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 px-2 py-1 bg-red-500/90 text-white rounded text-xs font-medium">
                        {Math.round(video.similarity * 100)}% match
                      </div>
                    </div>
                    <div className="p-3">
                      <h5 className="text-sm font-medium line-clamp-2">{video.title}</h5>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">ID: {video.id}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Info Section */}
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
        <h3 className="text-sm font-semibold mb-3">How it works</h3>
        <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
          <li className="flex items-start gap-2">
            <span className="text-[var(--accent-primary)] mt-1">•</span>
            <span>The system analyzes video fingerprints using perceptual hashing</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[var(--accent-primary)] mt-1">•</span>
            <span>Videos with 90%+ similarity are flagged as potential duplicates</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[var(--accent-primary)] mt-1">•</span>
            <span>Check before uploading to avoid duplicate content in the database</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
