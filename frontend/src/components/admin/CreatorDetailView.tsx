/**
 * Creator Detail View Component
 * 
 * Shows complete creator profile with:
 * - All videos with moderation actions
 * - Stats (views, videos, subscribers)
 * - Ban history
 * - Warning history
 * - Content moderation (block/delete video)
 */

'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Video, Eye, Users, Ban, Trash2,
  AlertTriangle, Flag, CheckCircle, XCircle, Calendar
} from 'lucide-react';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';

interface CreatorDetailViewProps {
  creatorId: string;
  onBack: () => void;
}

interface CreatorVideo {
  id: string;
  title: string;
  thumbnail: string;
  views: number;
  duration: number;
  status: 'READY' | 'PROCESSING' | 'BLOCKED';
  createdAt: string;
}

interface Creator {
  id: string;
  username: string;
  email: string;
  role: string;
  videoCount: number;
  totalViews: number;
  subscriberCount: number;
  createdAt: string;
  banHistory?: Array<{
    id: string;
    reason: string;
    type: 'temporary' | 'permanent';
    duration?: number;
    createdAt: string;
    expiresAt?: string;
  }>;
  warnings?: Array<{
    id: string;
    type: string;
    message: string;
    severity: 'low' | 'medium' | 'high';
    createdAt: string;
  }>;
}

export function CreatorDetailView({ creatorId, onBack }: CreatorDetailViewProps) {
  const queryClient = useQueryClient();
  const { confirm, prompt } = useConfirm();
  const [activeTab, setActiveTab] = useState<'videos' | 'history' | 'warnings'>('videos');

  // Fetch creator details
  const { data: creator, isLoading: loadingCreator } = useQuery({
    queryKey: ['admin', 'creator', creatorId],
    queryFn: async () => {
      const { data } = await api.get(`/admin/users/${creatorId}`);
      return data as Creator;
    },
  });

  // Fetch creator videos
  const { data: videosData, isLoading: loadingVideos } = useQuery({
    queryKey: ['admin', 'creator', creatorId, 'videos'],
    queryFn: async () => {
      const { data } = await api.get(`/admin/creators/${creatorId}/videos`);
      return data;
    },
  });

  // Block video mutation
  const blockVideoMutation = useMutation({
    mutationFn: async ({ videoId, reason }: { videoId: string; reason: string }) => {
      await api.post(`/admin/videos/${videoId}/block`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'creator', creatorId, 'videos'] });
      showToast.success('Video blocked successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to block video');
    },
  });

  // Delete video mutation
  // Uses /videos/:id endpoint (not /admin/videos) per backend API
  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.delete(`/videos/${videoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'creator', creatorId, 'videos'] });
      showToast.success('Video deleted successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to delete video');
    },
  });

  const handleBlockVideo = async (videoId: string, title: string) => {
    const reason = await prompt({
      title: 'Block Video',
      message: `Reason for blocking "${title}":`,
      placeholder: 'Enter reason (minimum 10 characters)',
      confirmText: 'Block',
      variant: 'warning',
    });
    if (reason && reason.length >= 10) {
      blockVideoMutation.mutate({ videoId, reason });
    } else if (reason) {
      showToast.error('Reason must be at least 10 characters');
    }
  };

  const handleDeleteVideo = async (videoId: string, title: string) => {
    const confirmed = await confirm({
      title: 'Delete Video',
      message: `Are you sure you want to DELETE "${title}"? This action cannot be undone!`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      deleteVideoMutation.mutate(videoId);
    }
  };

  const videos: CreatorVideo[] = videosData?.videos || [];

  if (loadingCreator) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-[var(--text-secondary)]">Loading creator details...</div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-[var(--text-secondary)]">Creator not found</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header with back button */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Creators
        </button>
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{creator.username}</h1>
            <p className="text-sm text-[var(--text-secondary)]">{creator.email}</p>
          </div>
          <div className="text-right">
            <span className="inline-block px-3 py-1 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] rounded-lg text-sm font-semibold">
              {creator.role}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Video className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{creator.videoCount || 0}</p>
              <p className="text-xs text-[var(--text-secondary)]">Videos</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Eye className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{creator.totalViews?.toLocaleString() || 0}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Views</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{creator.subscriberCount || 0}</p>
              <p className="text-xs text-[var(--text-secondary)]">Subscribers</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{creator.warnings?.length || 0}</p>
              <p className="text-xs text-[var(--text-secondary)]">Warnings</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[var(--bg-hover)] mb-6">
        <div className="flex gap-1">
          {[
            { id: 'videos', label: 'Videos', icon: Video },
            { id: 'history', label: 'Ban History', icon: Ban },
            { id: 'warnings', label: 'Warnings', icon: AlertTriangle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'videos' && (
        <div>
          {loadingVideos ? (
            <div className="text-center py-12 text-[var(--text-secondary)]">Loading videos...</div>
          ) : videos.length === 0 ? (
            <div className="text-center py-12">
              <Video className="w-16 h-16 mx-auto mb-4 text-[var(--text-muted)]" />
              <p className="text-[var(--text-secondary)]">No videos uploaded yet</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {videos.map((video) => (
                <div
                  key={video.id}
                  className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg p-4 flex items-center gap-4"
                >
                  <img
                    src={video.thumbnail || '/placeholder.jpg'}
                    alt={video.title}
                    className="w-32 h-20 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{video.title}</h3>
                    <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {video.views.toLocaleString()} views
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(video.createdAt).toLocaleDateString()}
                      </span>
                      {video.status === 'BLOCKED' && (
                        <span className="px-2 py-0.5 bg-red-500/10 text-red-500 rounded">
                          Blocked
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {video.status !== 'BLOCKED' && (
                      <button
                        onClick={() => handleBlockVideo(video.id, video.title)}
                        disabled={blockVideoMutation.isPending}
                        className="p-2 hover:bg-yellow-500/10 text-yellow-500 rounded transition-colors disabled:opacity-50"
                        title="Block video"
                      >
                        <Flag className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteVideo(video.id, video.title)}
                      disabled={deleteVideoMutation.isPending}
                      className="p-2 hover:bg-red-500/10 text-red-500 rounded transition-colors disabled:opacity-50"
                      title="Delete video"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div>
          {(!creator.banHistory || creator.banHistory.length === 0) ? (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <p className="text-[var(--text-secondary)]">No ban history</p>
            </div>
          ) : (
            <div className="space-y-3">
              {creator.banHistory.map((ban) => (
                <div
                  key={ban.id}
                  className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      ban.type === 'permanent' 
                        ? 'bg-red-500/10 text-red-500'
                        : 'bg-yellow-500/10 text-yellow-500'
                    }`}>
                      {ban.type === 'permanent' ? 'Permanent Ban' : `${ban.duration} days`}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {new Date(ban.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm">{ban.reason}</p>
                  {ban.expiresAt && (
                    <p className="text-xs text-[var(--text-secondary)] mt-2">
                      Expires: {new Date(ban.expiresAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'warnings' && (
        <div>
          {(!creator.warnings || creator.warnings.length === 0) ? (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <p className="text-[var(--text-secondary)]">No warnings issued</p>
            </div>
          ) : (
            <div className="space-y-3">
              {creator.warnings.map((warning) => (
                <div
                  key={warning.id}
                  className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        warning.severity === 'high' 
                          ? 'bg-red-500/10 text-red-500'
                          : warning.severity === 'medium'
                          ? 'bg-yellow-500/10 text-yellow-500'
                          : 'bg-green-500/10 text-green-500'
                      }`}>
                        {warning.severity.toUpperCase()}
                      </span>
                      <span className="text-sm font-semibold">{warning.type}</span>
                    </div>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {new Date(warning.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">{warning.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
