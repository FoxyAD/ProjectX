import { useState } from 'react';
import { Video, Trash2, Play, AlertCircle, CheckCircle, Clock, Loader2, RefreshCw, Wand2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';

interface VideoItem {
  id: string;
  title: string;
  description: string;
  status: 'processing' | 'ready' | 'failed';
  duration: number;
  viewsCount: number;
  creator: string;
  createdAt: string;
  introStart?: number;
  introEnd?: number;
  outroStart?: number;
  outroEnd?: number;
}

export function VideoManagement() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();

  const { data: videos, isLoading } = useQuery({
    queryKey: ['admin', 'videos', page],
    queryFn: async () => {
      const { data } = await api.get('/videos', {
        params: { limit: 20, offset: (page - 1) * 20 },
      });
      return data as VideoItem[];
    },
  });

  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.delete(`/videos/${videoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'videos'] });
      showToast.success('Video deleted successfully');
    },
    onError: () => {
      showToast.error('Failed to delete video');
    },
  });

  const detectIntroOutroMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.post(`/videos/${videoId}/detect-intro-outro`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'videos'] });
      showToast.success('Intro/outro detection started');
    },
    onError: () => {
      showToast.error('Failed to start intro/outro detection');
    },
  });

  const manualTranscodeMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.post(`/videos/${videoId}/transcode`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'videos'] });
      showToast.success('Transcode job started');
    },
    onError: () => {
      showToast.error('Failed to start transcode');
    },
  });

  const handleDelete = async (videoId: string, title: string) => {
    const confirmed = await confirm({
      title: 'Delete Video',
      message: `Delete video "${title}"? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      deleteVideoMutation.mutate(videoId);
    }
  };

  const handleDetectIntroOutro = async (videoId: string, title: string) => {
    const confirmed = await confirm({
      title: 'Detect Intro/Outro',
      message: `Start intro/outro detection for "${title}"?`,
      confirmText: 'Start Detection',
      variant: 'info',
    });
    if (confirmed) {
      detectIntroOutroMutation.mutate(videoId);
    }
  };

  const handleManualTranscode = async (videoId: string, title: string) => {
    const confirmed = await confirm({
      title: 'Manual Transcode',
      message: `Manually trigger transcode for "${title}"?`,
      confirmText: 'Start Transcode',
      variant: 'warning',
    });
    if (confirmed) {
      manualTranscodeMutation.mutate(videoId);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      ready: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10', label: 'Ready' },
      processing: { icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10', label: 'Processing' },
      failed: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10', label: 'Failed' },
    };
    const badge = badges[status as keyof typeof badges] || badges.ready;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${badge.bg} ${badge.color}`}>
        <Icon className="w-3 h-3" />
        {badge.label}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold mb-1">Video Management</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Manage all videos in the system
          </p>
        </div>
        <div className="text-sm text-[var(--text-secondary)]">
          {videos?.length || 0} videos
        </div>
      </div>

      {!videos || videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Video className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-sm text-[var(--text-secondary)]">No videos found</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--bg-hover)]">
                <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">Title</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">Status</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">Creator</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">Views</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">Duration</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">Intro/Outro</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {videos.map((video) => (
                <tr
                  key={video.id}
                  className="border-b border-[var(--bg-hover)] hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[var(--bg-elevated)] rounded flex items-center justify-center">
                        <Play className="w-5 h-5 text-[var(--accent-primary)]" />
                      </div>
                      <div>
                        <div className="text-sm font-medium line-clamp-1">{video.title}</div>
                        <div className="text-xs text-[var(--text-secondary)] line-clamp-1">
                          {video.description || 'No description'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">{getStatusBadge(video.status)}</td>
                  <td className="py-3 px-4 text-sm">{video.creator || 'Unknown'}</td>
                  <td className="py-3 px-4 text-sm">{(video.viewsCount || 0).toLocaleString()}</td>
                  <td className="py-3 px-4 text-sm">{Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}</td>
                  <td className="py-3 px-4">
                    {video.introEnd || video.outroStart ? (
                      <div className="text-xs">
                        {video.introEnd && (
                          <div className="text-[var(--text-secondary)]">
                            Intro: 0:00 - {Math.floor(video.introEnd / 60)}:{(video.introEnd % 60).toString().padStart(2, '0')}
                          </div>
                        )}
                        {video.outroStart && (
                          <div className="text-[var(--text-secondary)]">
                            Outro: {Math.floor(video.outroStart / 60)}:{(video.outroStart % 60).toString().padStart(2, '0')} - end
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">Not detected</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleDetectIntroOutro(video.id, video.title)}
                        disabled={detectIntroOutroMutation.isPending}
                        className="p-2 hover:bg-[var(--accent-primary)]/10 rounded-lg transition-colors disabled:opacity-50"
                        title="Detect Intro/Outro"
                      >
                        {detectIntroOutroMutation.isPending ? (
                          <Loader2 className="w-4 h-4 text-[var(--accent-primary)] animate-spin" />
                        ) : (
                          <Wand2 className="w-4 h-4 text-[var(--accent-primary)]" />
                        )}
                      </button>
                      <button
                        onClick={() => handleManualTranscode(video.id, video.title)}
                        disabled={manualTranscodeMutation.isPending}
                        className="p-2 hover:bg-yellow-500/10 rounded-lg transition-colors disabled:opacity-50"
                        title="Manual Transcode"
                      >
                        {manualTranscodeMutation.isPending ? (
                          <Loader2 className="w-4 h-4 text-yellow-500 animate-spin" />
                        ) : (
                          <RefreshCw className="w-4 h-4 text-yellow-500" />
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(video.id, video.title)}
                        disabled={deleteVideoMutation.isPending}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete Video"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
