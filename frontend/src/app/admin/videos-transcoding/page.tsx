'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, PlayCircle, XCircle, CheckCircle, Clock } from 'lucide-react';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';

interface Video {
  id: string;
  title: string;
  status: 'processing' | 'ready' | 'failed';
  uploaderUsername: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminVideosTranscodingPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthStore();
  const [statusFilter, setStatusFilter] = useState<'all' | 'processing' | 'failed' | 'ready'>('all');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Fetch videos
  const { data: videosData, isLoading, refetch } = useQuery({
    queryKey: ['admin', 'videos', statusFilter],
    queryFn: async () => {
      const { data } = await api.get('/admin/videos', {
        params: {
          limit: 100,
          offset: 0,
          ...(statusFilter !== 'all' && { status: statusFilter }),
        },
      });
      return data;
    },
  });

  // Retry mutation
  const retryMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.post(`/admin/videos/${videoId}/retry-transcoding`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'videos'] });
      showToast.success('Transcoding retry initiated!');
    },
    onError: (error: any) => {
      showToast.error(error.response?.data?.message || 'Failed to retry transcoding');
    },
  });

  const videos: Video[] = videosData?.videos || [];
  
  const stats = {
    processing: videos.filter(v => v.status === 'processing').length,
    ready: videos.filter(v => v.status === 'ready').length,
    failed: videos.filter(v => v.status === 'failed').length,
  };

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Video Transcoding Status</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Monitor video transcoding progress and retry failed videos
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <Clock className="w-8 h-8 text-yellow-500" />
            <div>
              <div className="text-2xl font-bold">{stats.processing}</div>
              <div className="text-sm text-[var(--text-secondary)]">Processing</div>
            </div>
          </div>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-500" />
            <div>
              <div className="text-2xl font-bold">{stats.ready}</div>
              <div className="text-sm text-[var(--text-secondary)]">Ready</div>
            </div>
          </div>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <XCircle className="w-8 h-8 text-red-500" />
            <div>
              <div className="text-2xl font-bold">{stats.failed}</div>
              <div className="text-sm text-[var(--text-secondary)]">Failed</div>
            </div>
          </div>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <PlayCircle className="w-8 h-8 text-[var(--accent-primary)]" />
            <div>
              <div className="text-2xl font-bold">{videos.length}</div>
              <div className="text-sm text-[var(--text-secondary)]">Total</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          {(['all', 'processing', 'failed', 'ready'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === filter
                  ? 'bg-[var(--accent-primary)] text-black'
                  : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>

        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Videos Table */}
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : videos.length === 0 ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            No videos found
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-[var(--bg-primary)]">
              <tr>
                <th className="p-4 text-left text-sm font-semibold">Title</th>
                <th className="p-4 text-left text-sm font-semibold">Uploader</th>
                <th className="p-4 text-left text-sm font-semibold">Status</th>
                <th className="p-4 text-left text-sm font-semibold">Created</th>
                <th className="p-4 text-left text-sm font-semibold">Updated</th>
                <th className="p-4 text-right text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bg-hover)]">
              {videos.map((video) => (
                <tr
                  key={video.id}
                  className="hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <td className="p-4 text-sm max-w-md truncate">{video.title}</td>
                  <td className="p-4 text-sm">{video.uploaderUsername}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        video.status === 'ready'
                          ? 'bg-green-500/10 text-green-500'
                          : video.status === 'processing'
                          ? 'bg-yellow-500/10 text-yellow-500'
                          : 'bg-red-500/10 text-red-500'
                      }`}
                    >
                      {video.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-[var(--text-secondary)]">
                    {new Date(video.createdAt).toLocaleString()}
                  </td>
                  <td className="p-4 text-sm text-[var(--text-secondary)]">
                    {new Date(video.updatedAt).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      {video.status === 'failed' && (
                        <button
                          onClick={() => retryMutation.mutate(video.id)}
                          disabled={retryMutation.isPending}
                          className="flex items-center gap-2 px-3 py-1 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded text-sm font-medium transition-colors disabled:opacity-50"
                          title="Retry transcoding"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Retry
                        </button>
                      )}
                      {video.status === 'processing' && (
                        <span className="text-xs text-[var(--text-secondary)]">
                          In progress...
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
