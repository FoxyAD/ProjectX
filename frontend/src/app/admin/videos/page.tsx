'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Video, CheckCircle, Clock, AlertTriangle, Eye } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { VideoManagementAdvanced } from '@/components/admin/VideoManagementAdvanced';
import { VideoUploadForm } from '@/components/admin/VideoUploadForm';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Link from 'next/link';

export default function AdminVideosPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [showUpload, setShowUpload] = useState(false);

  // 🔒 SECURITY: Redirect non-admin users
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Fetch video stats
  const { data: videosData } = useQuery({
    queryKey: ['admin', 'videos-stats'],
    queryFn: async () => {
      const { data } = await api.get('/admin/videos', { params: { limit: 1000 } });
      return data;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  const videos = videosData?.videos || [];
  const stats = {
    total: videos.length,
    ready: videos.filter((v: any) => v.status === 'ready' || v.status === 'READY').length,
    processing: videos.filter((v: any) => v.status === 'processing' || v.status === 'PROCESSING').length,
    failed: videos.filter((v: any) => v.status === 'failed' || v.status === 'FAILED').length,
    totalViews: videos.reduce((sum: number, v: any) => sum + (v.viewsCount || 0), 0),
  };

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Video Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Search, filter, preview and manage all videos
          </p>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] text-black rounded-lg hover:bg-[var(--accent-hover)] transition-colors font-medium"
        >
          <Upload className="w-4 h-4" />
          {showUpload ? 'Hide Upload' : 'Upload Video'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <Video className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Videos</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.ready}</p>
              <p className="text-xs text-[var(--text-secondary)]">Ready</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.processing}</p>
              <p className="text-xs text-[var(--text-secondary)]">Processing</p>
            </div>
          </div>
        </div>
        <Link href="/admin/videos-transcoding?status=failed" className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-red-500/50 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.failed}</p>
              <p className="text-xs text-[var(--text-secondary)]">Failed</p>
            </div>
          </div>
        </Link>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Eye className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Views</p>
            </div>
          </div>
        </div>
      </div>

      {showUpload && (
        <div className="mb-6">
          <VideoUploadForm />
        </div>
      )}

      <VideoManagementAdvanced />
    </div>
  );
}
