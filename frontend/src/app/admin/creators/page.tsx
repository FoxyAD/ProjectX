/**
 * Admin Creators Management Page - COMPLETE CONTROL CENTER
 * 
 * Full control over active creators:
 * - View all creators (list)
 * - Click creator → See all their content
 * - Content moderation (block/delete videos)
 * - Ban system (temporary/permanent)
 * - Send warnings to creators
 * - View ban/warning history
 * - Demote to regular user
 * - Delete creator account
 */

'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Ban, Shield, Trash2, Video, Users, AlertCircle, AlertTriangle } from 'lucide-react';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';
import { BanCreatorModal } from '@/components/admin/BanCreatorModal';
import { WarningModal } from '@/components/admin/WarningModal';
import { CreatorDetailView } from '@/components/admin/CreatorDetailView';

interface Creator {
  id: string;
  email: string;
  username: string;
  role: 'CREATOR';
  createdAt: string;
  videoCount?: number;
  subscriberCount?: number;
  isBanned?: boolean;
}

export default function AdminCreatorsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCreator, setSelectedCreator] = useState<string | null>(null);
  const [banModal, setBanModal] = useState<{
    isOpen: boolean;
    creator: Creator | null;
  }>({
    isOpen: false,
    creator: null,
  });
  const [warningModal, setWarningModal] = useState<{
    isOpen: boolean;
    creator: Creator | null;
  }>({
    isOpen: false,
    creator: null,
  });

  // 🔒 SECURITY: Redirect non-admin users
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Fetch all creators
  const { data: creatorsData, isLoading } = useQuery({
    queryKey: ['admin', 'creators'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users', {
        params: { role: 'CREATOR', limit: 100 },
      });
      return data;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  // Delete creator mutation
  const deleteMutation = useMutation({
    mutationFn: async (creatorId: string) => {
      await api.delete(`/admin/users/${creatorId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'creators'] });
      showToast.success('Creator deleted successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to delete creator');
    },
  });

  // Demote to USER mutation
  const demoteMutation = useMutation({
    mutationFn: async (creatorId: string) => {
      await api.put(`/admin/users/${creatorId}/role`, { role: 'USER' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'creators'] });
      showToast.success('Creator demoted to regular user');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to demote creator');
    },
  });

  const creators: Creator[] = creatorsData?.users || [];

  // Filter creators
  const filteredCreators = creators.filter((creator) => {
    const matchesSearch =
      searchQuery === '' ||
      creator.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      creator.username.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleDelete = async (creator: Creator) => {
    const confirmed = await confirm({
      title: 'Delete Creator',
      message: `Are you sure you want to DELETE ${creator.username}? This action cannot be undone!`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      deleteMutation.mutate(creator.id);
    }
  };

  const handleDemote = async (creator: Creator) => {
    const confirmed = await confirm({
      title: 'Demote Creator',
      message: `Demote ${creator.username} to regular USER? They will lose all creator privileges.`,
      confirmText: 'Demote',
      variant: 'warning',
    });
    if (confirmed) {
      demoteMutation.mutate(creator.id);
    }
  };

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  // If a creator is selected, show detail view
  if (selectedCreator) {
    return (
      <div className="px-6 py-6 max-w-[1760px] mx-auto">
        <CreatorDetailView 
          creatorId={selectedCreator} 
          onBack={() => setSelectedCreator(null)}
        />
      </div>
    );
  }

  // Otherwise show list view
  return (
    <div className="px-6 py-6 max-w-[1760px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Creator Management</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Full control over active creators - Ban, demote, delete, view stats
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by email or username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-sm focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(34,211,238,0.1)] rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{filteredCreators.length}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Creators</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Video className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{creators.reduce((sum, c) => sum + (c.videoCount || 0), 0)}</p>
              <p className="text-xs text-[var(--text-secondary)]">Total Videos</p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{creators.filter(c => c.isBanned).length}</p>
              <p className="text-xs text-[var(--text-secondary)]">Banned Creators</p>
            </div>
          </div>
        </div>
      </div>

      {/* Creators Table */}
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-[var(--text-secondary)]">
            Loading creators...
          </div>
        ) : filteredCreators.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-[var(--text-muted)]" />
            <p className="text-[var(--text-secondary)]">No creators found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-[var(--bg-primary)] border-b border-[var(--bg-hover)]">
                <th className="text-left p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                  Creator
                </th>
                <th className="text-left p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                  Email
                </th>
                <th className="text-center p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                  Videos
                </th>
                <th className="text-center p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                  Subscribers
                </th>
                <th className="text-left p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                  Joined
                </th>
                <th className="text-center p-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bg-hover)]">
              {filteredCreators.map((creator) => (
                <tr key={creator.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                  <td className="p-4">
                    <div className="font-medium">{creator.username}</div>
                    {creator.isBanned && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-500/10 text-red-500 rounded text-xs mt-1">
                        <Ban className="w-3 h-3" />
                        Banned
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-[var(--text-secondary)]">
                    {creator.email}
                  </td>
                  <td className="p-4 text-center text-sm">
                    {creator.videoCount || 0}
                  </td>
                  <td className="p-4 text-center text-sm">
                    {creator.subscriberCount || 0}
                  </td>
                  <td className="p-4 text-sm text-[var(--text-secondary)]">
                    {new Date(creator.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-center gap-2">
                      {/* View Details */}
                      <button
                        onClick={() => setSelectedCreator(creator.id)}
                        className="p-2 hover:bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] rounded transition-colors"
                        title="View creator details"
                      >
                        <Video className="w-4 h-4" />
                      </button>

                      {/* Send Warning */}
                      <button
                        onClick={() => setWarningModal({ isOpen: true, creator })}
                        className="p-2 hover:bg-yellow-500/10 text-yellow-500 rounded transition-colors"
                        title="Send warning"
                      >
                        <AlertTriangle className="w-4 h-4" />
                      </button>

                      {/* Ban Creator */}
                      <button
                        onClick={() => setBanModal({ isOpen: true, creator })}
                        className="p-2 hover:bg-red-500/10 text-red-500 rounded transition-colors"
                        title="Ban creator"
                      >
                        <Ban className="w-4 h-4" />
                      </button>

                      {/* Demote to USER */}
                      <button
                        onClick={() => handleDemote(creator)}
                        disabled={demoteMutation.isPending}
                        className="p-2 hover:bg-orange-500/10 text-orange-500 rounded transition-colors disabled:opacity-50"
                        title="Demote to user"
                      >
                        <Shield className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(creator)}
                        disabled={deleteMutation.isPending}
                        className="p-2 hover:bg-red-600/10 text-red-600 rounded transition-colors disabled:opacity-50"
                        title="Delete creator"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Ban Modal */}
      {banModal.isOpen && banModal.creator && (
        <BanCreatorModal
          creator={banModal.creator}
          isOpen={banModal.isOpen}
          onClose={() => setBanModal({ isOpen: false, creator: null })}
        />
      )}

      {/* Warning Modal */}
      {warningModal.isOpen && warningModal.creator && (
        <WarningModal
          creator={warningModal.creator}
          isOpen={warningModal.isOpen}
          onClose={() => setWarningModal({ isOpen: false, creator: null })}
        />
      )}
    </div>
  );
}
