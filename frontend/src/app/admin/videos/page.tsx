'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { VideoManagementAdvanced } from '@/components/admin/VideoManagementAdvanced';
import { VideoUploadForm } from '@/components/admin/VideoUploadForm';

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

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Video Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Search, filter, preview and manage all videos
          </p>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="flex items-center gap-2 px-6 py-3 bg-[var(--accent-primary)] text-white rounded-lg hover:bg-[var(--accent-hover)] transition-colors font-medium"
        >
          <Upload className="w-5 h-5" />
          {showUpload ? 'Hide Upload' : 'Upload Video'}
        </button>
      </div>

      {showUpload && (
        <div className="mb-8">
          <VideoUploadForm />
        </div>
      )}

      <VideoManagementAdvanced />
    </div>
  );
}
