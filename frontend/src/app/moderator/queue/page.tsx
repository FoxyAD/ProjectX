'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Shield, Check, X, Video as VideoIcon, Clock } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { RejectModal } from '@/components/RejectModal';
import { useConfirm } from '@/components/ConfirmModal';

interface QueueItem {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  duration: number;
  uploadedBy: string;
  uploaderUsername: string;
  uploaderDisplayName: string;
  createdAt: string;
  type: string;
}

export default function ModerationQueuePage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [videoToReject, setVideoToReject] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'MODERATOR' && user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || (user?.role !== 'MODERATOR' && user?.role !== 'ADMIN')) {
    return null;
  }

  // Fetch moderation queue
  const { data: queueData, isLoading } = useQuery({
    queryKey: ['moderation-queue'],
    queryFn: async () => {
      const { data } = await api.get('/moderator/queue', {
        params: { limit: 50, offset: 0 }
      });
      return data;
    },
  });

  const approveVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.put(`/moderator/videos/${videoId}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderation-queue'] });
    },
  });

  const rejectVideoMutation = useMutation({
    mutationFn: async ({ videoId, reason }: { videoId: string; reason?: string }) => {
      await api.put(`/moderator/videos/${videoId}/reject`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderation-queue'] });
    },
  });

  const handleApprove = async (videoId: string, title: string) => {
    const confirmed = await confirm({
      title: 'Approve Video',
      message: `Approve video: "${title}"?`,
      confirmText: 'Approve',
      variant: 'default',
    });
    if (confirmed) {
      approveVideoMutation.mutate(videoId);
    }
  };

  const handleReject = (videoId: string, title: string) => {
    setVideoToReject({ id: videoId, title });
    setRejectModalOpen(true);
  };

  const handleRejectSubmit = (reason: string) => {
    if (videoToReject) {
      rejectVideoMutation.mutate({ 
        videoId: videoToReject.id, 
        reason: reason || undefined 
      });
    }
  };

  const items = (queueData?.items || []) as QueueItem[];

  if (isLoading) {
    return (
      <div className="px-6 py-6 max-w-[1760px] mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">Loading moderation queue...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Moderation Queue</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Review pending content ({items.length} items)
        </p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-[var(--bg-secondary)] rounded-xl">
          <Shield className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium">No pending items</p>
          <p className="text-sm text-[var(--text-secondary)] mt-2">All content has been reviewed</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="bg-[var(--bg-secondary)] rounded-xl p-6">
              <div className="flex gap-4">
                {/* Thumbnail */}
                {item.thumbnailUrl ? (
                  <img 
                    src={item.thumbnailUrl} 
                    alt={item.title} 
                    className="w-40 h-24 object-cover rounded-lg flex-shrink-0"
                  />
                ) : (
                  <div className="w-40 h-24 bg-[var(--bg-hover)] rounded-lg flex items-center justify-center flex-shrink-0">
                    <VideoIcon className="w-8 h-8 text-[var(--text-muted)]" />
                  </div>
                )}

                <div className="flex-1">
                  {/* Title */}
                  <h3 className="font-medium text-lg mb-2">{item.title}</h3>

                  {/* Metadata */}
                  <div className="text-sm text-[var(--text-secondary)] mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span>Uploader: {item.uploaderDisplayName || item.uploaderUsername}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>Uploaded: {new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApprove(item.id, item.title)}
                      disabled={approveVideoMutation.isPending}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(item.id, item.title)}
                      disabled={rejectVideoMutation.isPending}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                      <X className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      <RejectModal
        isOpen={rejectModalOpen}
        onClose={() => {
          setRejectModalOpen(false);
          setVideoToReject(null);
        }}
        onSubmit={handleRejectSubmit}
        title="video"
        itemTitle={videoToReject?.title}
      />
    </div>
  );
}
