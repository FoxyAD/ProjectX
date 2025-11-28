'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Video, Check, X, Loader2, Eye } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';

interface VideoItem {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  duration: number;
  status: string;
  uploadedBy: string;
  uploaderUsername: string;
  createdAt: string;
}

export default function VideoReviewPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [statusFilter] = useState<string>('pending');

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'MODERATOR' && user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || (user?.role !== 'MODERATOR' && user?.role !== 'ADMIN')) {
    return null;
  }

  // Fetch videos
  const { data, isLoading } = useQuery({
    queryKey: ['moderator-videos', statusFilter],
    queryFn: async () => {
      const { data } = await api.get('/moderator/videos', {
        params: { status: statusFilter, limit: 50, offset: 0 }
      });
      return data;
    },
  });

  const videos: VideoItem[] = data?.items || [];

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.put(`/moderator/videos/${videoId}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderator-videos'] });
      showToast.success('Video approved successfully!');
    },
    onError: (error: any) => {
      showToast.error(error.response?.data?.message || 'Failed to approve video');
    },
  });

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.put(`/moderator/videos/${videoId}/reject`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderator-videos'] });
      showToast.success('Video rejected successfully!');
    },
    onError: (error: any) => {
      showToast.error(error.response?.data?.message || 'Failed to reject video');
    },
  });

  const handleApprove = (videoId: string) => {
    approveMutation.mutate(videoId);
  };

  const handleReject = (videoId: string) => {
    rejectMutation.mutate(videoId);
  };

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Video Review</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Review uploaded videos ({videos.length} pending review)
        </p>
      </div>

      {/* Videos Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-[var(--bg-secondary)] rounded-xl">
          <Video className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No videos pending review</p>
          <p className="text-sm text-[var(--text-secondary)] mt-2">All caught up!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {videos.map((video) => (
            <div
              key={video.id}
              className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl overflow-hidden hover:border-[var(--accent-primary)] transition-colors"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video bg-[var(--bg-elevated)] flex items-center justify-center">
                {video.thumbnailUrl ? (
                  <img 
                    src={video.thumbnailUrl} 
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Video className="w-12 h-12 text-[var(--text-muted)]" />
                )}
                {/* Duration badge */}
                <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 rounded text-xs font-medium">
                  {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-medium line-clamp-2 mb-2">{video.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-3">
                  {video.description || 'No description'}
                </p>
                
                {/* Metadata */}
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-4">
                  <span>By: <strong>{video.uploaderUsername}</strong></span>
                  <span>•</span>
                  <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => router.push(`/watch/${video.id}`)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[var(--bg-hover)] hover:bg-[var(--bg-elevated)] rounded-lg text-sm font-medium transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    Watch
                  </button>
                  <button
                    onClick={() => handleApprove(video.id)}
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                    className="p-2 bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-white rounded-lg transition-colors disabled:opacity-50"
                    title="Approve"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleReject(video.id)}
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                    className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-colors disabled:opacity-50"
                    title="Reject"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
