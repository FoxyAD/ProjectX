'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { UserManagementAdvanced } from '@/components/admin/UserManagementAdvanced';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Users, UserPlus, Shield, Ban, Download } from 'lucide-react';

export default function AdminUsersPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  // 🔒 SECURITY: Redirect non-admin users
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Fetch user stats
  const { data: usersData } = useQuery({
    queryKey: ['admin', 'users-stats'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users', { params: { limit: 1000 } });
      return data;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  const users = usersData?.users || [];
  const stats = {
    total: users.length,
    creators: users.filter((u: any) => u.role === 'CREATOR').length,
    admins: users.filter((u: any) => u.role === 'ADMIN').length,
    banned: users.filter((u: any) => u.isBanned).length,
  };

  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">User Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage user accounts and permissions
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-sm">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--accent-primary)]/10 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Users</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.creators}</p>
              <p className="text-xs text-[var(--text-secondary)]">Creators</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.admins}</p>
              <p className="text-xs text-[var(--text-secondary)]">Admins</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
              <Ban className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.banned}</p>
              <p className="text-xs text-[var(--text-secondary)]">Banned</p>
            </div>
          </div>
        </div>
      </div>
      
      <UserManagementAdvanced />
    </div>
  );
}
