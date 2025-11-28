'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Video, Trash2, Edit2, Eye, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { EditVideoModal } from '@/components/EditVideoModal';

interface VideoItem {
  id: string;
  title: string;
  description: string;
  status: 'processing' | 'ready' | 'failed';
  duration: number;
  viewsCount: number;
  createdAt: string;
}

export default function MyVideosPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);

  // Redirect if not creator
  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
    return null;
  }

  // Fetch user's videos using dedicated endpoint
  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['my-videos'],
    queryFn: async () => {
      const { data } = await api.get('/users/me/videos', {
        params: { limit: 50, offset: 0 }
      });
      return data;
    },
  });

  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.delete(`/videos/${videoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['creator', 'my-videos'] });
    },
  });

  const handleDelete = (videoId: string, title: string) => {
    if (confirm(`Delete "${title}"? This cannot be undone.`)) {
      deleteVideoMutation.mutate(videoId);
    }
  };

  const handleEdit = (video: VideoItem) => {
    setEditingVideo(video);
  };

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Videos</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your uploaded videos
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
        </div>
      ) : !videos || videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center bg-[var(--bg-secondary)] rounded-xl">
          <Video className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium mb-2">No videos yet</p>
          <p className="text-sm text-[var(--text-secondary)] mb-4">Start by uploading your first video</p>
          <button
            onClick={() => router.push('/creator/upload')}
            className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium transition-colors"
          >
            Upload Video
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {videos.map((video: VideoItem) => (
            <div
              key={video.id}
              className="flex items-center gap-4 p-4 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl hover:border-[var(--accent-primary)] transition-colors"
            >
              <div className="w-32 h-20 bg-[var(--bg-elevated)] rounded flex items-center justify-center flex-shrink-0">
                <Video className="w-8 h-8 text-[var(--accent-primary)]" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium line-clamp-1 mb-1">{video.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] line-clamp-1 mb-2">
                  {video.description || 'No description'}
                </p>
                <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                  <span className={`px-2 py-1 rounded ${
                    video.status === 'ready' ? 'bg-green-500/10 text-green-500' :
                    video.status === 'processing' ? 'bg-yellow-500/10 text-yellow-500' :
                    'bg-red-500/10 text-red-500'
                  }`}>
                    {video.status}
                  </span>
                  <span>{video.viewsCount} views</span>
                  <span>{Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => router.push(`/watch/${video.id}`)}
                  className="p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
                  title="View"
                >
                  <Eye className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleEdit(video)}
                  className="p-2 hover:bg-[var(--accent-primary)]/10 rounded-lg transition-colors"
                  title="Edit"
                >
                  <Edit2 className="w-5 h-5 text-[var(--accent-primary)]" />
                </button>
                <button
                  onClick={() => handleDelete(video.id, video.title)}
                  disabled={deleteVideoMutation.isPending}
                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                  title="Delete"
                >
                  <Trash2 className="w-5 h-5 text-red-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingVideo && (
        <EditVideoModal
          video={editingVideo}
          onClose={() => setEditingVideo(null)}
        />
      )}
    </div>
  );
}
