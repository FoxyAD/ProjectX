'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { 
  Video, Trash2, Edit2, Eye, Loader2, PlayCircle, Filter, 
  ArrowUpDown, CheckCircle, Clock, AlertTriangle, ThumbsUp,
  MessageSquare, Calendar
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';
import { EditVideoModal } from '@/components/EditVideoModal';

interface VideoItem {
  id: string;
  title: string;
  description: string;
  status: 'PROCESSING' | 'READY' | 'FAILED';
  duration: number;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  thumbnailUrl: string;
  createdAt: string;
}

type FilterStatus = 'all' | 'READY' | 'PROCESSING' | 'FAILED';
type SortBy = 'newest' | 'oldest' | 'views' | 'title';

export default function MyVideosPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [sortBy, setSortBy] = useState<SortBy>('newest');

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

  // Filter and sort videos
  const filteredVideos = (videos as VideoItem[])
    .filter(v => filterStatus === 'all' || v.status === filterStatus)
    .sort((a, b) => {
      switch (sortBy) {
        case 'oldest': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'views': return (b.viewsCount || 0) - (a.viewsCount || 0);
        case 'title': return a.title.localeCompare(b.title);
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

  // Stats
  const stats = {
    total: videos.length,
    ready: (videos as VideoItem[]).filter(v => v.status === 'READY').length,
    processing: (videos as VideoItem[]).filter(v => v.status === 'PROCESSING').length,
    failed: (videos as VideoItem[]).filter(v => v.status === 'FAILED').length,
  };

  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await api.delete(`/videos/${videoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-videos'] });
      showToast.success('Video deleted successfully');
    },
    onError: () => {
      showToast.error('Failed to delete video');
    },
  });

  const handleDelete = async (videoId: string, title: string) => {
    const confirmed = await confirm({
      title: 'Delete Video',
      message: `Delete "${title}"? This cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      deleteVideoMutation.mutate(videoId);
    }
  };

  const handleEdit = (video: VideoItem) => {
    setEditingVideo(video);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">My Videos</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {stats.total} videos • {stats.ready} ready • {stats.processing} processing
          </p>
        </div>
        <button
          onClick={() => router.push('/creator/upload')}
          className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium transition-colors flex items-center gap-2 w-fit"
        >
          <Video className="w-4 h-4" />
          Upload New
        </button>
      </div>

      {/* Filter & Sort Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {/* Status Filters */}
        <div className="flex items-center gap-2 bg-[var(--bg-secondary)] rounded-lg p-1">
          {[
            { value: 'all', label: 'All', count: stats.total },
            { value: 'READY', label: 'Ready', count: stats.ready, color: 'text-green-500' },
            { value: 'PROCESSING', label: 'Processing', count: stats.processing, color: 'text-yellow-500' },
            { value: 'FAILED', label: 'Failed', count: stats.failed, color: 'text-red-500' },
          ].map(f => (
            <button
              key={f.value}
              onClick={() => setFilterStatus(f.value as FilterStatus)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filterStatus === f.value 
                  ? 'bg-[var(--bg-hover)] text-white' 
                  : 'text-[var(--text-secondary)] hover:text-white'
              }`}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 ml-auto">
          <ArrowUpDown className="w-4 h-4 text-[var(--text-secondary)]" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg px-3 py-1.5 text-xs outline-none focus:border-[var(--accent-primary)]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="views">Most Views</option>
            <option value="title">Title A-Z</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center bg-[var(--bg-secondary)] rounded-xl">
          <Video className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-lg font-medium mb-2">
            {videos.length === 0 ? 'No videos yet' : 'No videos match your filter'}
          </p>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            {videos.length === 0 ? 'Start by uploading your first video' : 'Try changing your filter settings'}
          </p>
          {videos.length === 0 && (
            <button
              onClick={() => router.push('/creator/upload')}
              className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium transition-colors"
            >
              Upload Video
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              className="flex items-start gap-4 p-4 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl hover:border-[var(--accent-primary)] transition-colors"
            >
              {/* Thumbnail */}
              <div className="relative w-40 aspect-video bg-[var(--bg-elevated)] rounded-lg overflow-hidden flex-shrink-0">
                {video.thumbnailUrl ? (
                  <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <PlayCircle className="w-10 h-10 text-[var(--text-muted)]" />
                  </div>
                )}
                {/* Duration Badge */}
                <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/80 rounded text-[10px] font-medium">
                  {formatDuration(video.duration || 0)}
                </div>
                {/* Status Badge */}
                <div className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-medium flex items-center gap-1 ${
                  video.status === 'READY' ? 'bg-green-500/90 text-white' :
                  video.status === 'PROCESSING' ? 'bg-yellow-500/90 text-black' :
                  'bg-red-500/90 text-white'
                }`}>
                  {video.status === 'READY' && <CheckCircle className="w-3 h-3" />}
                  {video.status === 'PROCESSING' && <Clock className="w-3 h-3" />}
                  {video.status === 'FAILED' && <AlertTriangle className="w-3 h-3" />}
                  {video.status}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-medium line-clamp-1 mb-1">{video.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] line-clamp-1 mb-3">
                  {video.description || 'No description'}
                </p>
                
                {/* Stats Row */}
                <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    {(video.viewsCount || 0).toLocaleString()} views
                  </span>
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    {(video.likesCount || 0).toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {(video.commentsCount || 0).toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(video.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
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
