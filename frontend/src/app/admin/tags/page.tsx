'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { TagManagementAdvanced } from '@/components/admin/TagManagementAdvanced';

export default function AdminTagsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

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
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Tag Management</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Search, create, and manage tags with bulk actions
        </p>
      </div>
      <TagManagementAdvanced />
    </div>
  );
}
