/**
 * User Management Advanced Component
 * With search, filters, bulk actions
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Filter, Trash2, UserCheck, Download, X, Ban, Shield } from 'lucide-react';
import api from '@/lib/api';
import { BanUserModal } from './BanUserModal';
import { useConfirm } from '@/components/ConfirmModal';

interface User {
  id: string;
  email: string;
  username: string;
  role: 'USER' | 'ADMIN' | 'CREATOR' | 'MODERATOR';
  createdAt: string;
}

export function UserManagementAdvanced() {
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'USER' | 'ADMIN'>('ALL');
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [banModal, setBanModal] = useState<{
    isOpen: boolean;
    user: User | null;
    action: 'ban' | 'unban';
    userType: 'user' | 'creator';
  }>({
    isOpen: false,
    user: null,
    action: 'ban',
    userType: 'user',
  });

  // Fetch users
  const { data: usersData, isLoading } = useQuery({
    queryKey: ['admin', 'users', 'advanced'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users', {
        params: { limit: 100, offset: 0 },
      });
      return data;
    },
  });

  const users: User[] = usersData?.users || [];

  // Filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      searchQuery === '' ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.username.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      await api.delete(`/admin/users/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      setSelectedUsers(new Set());
    },
  });

  // Bulk delete mutation
  const bulkDeleteMutation = useMutation({
    mutationFn: async (userIds: string[]) => {
      await Promise.all(userIds.map((id) => api.delete(`/admin/users/${id}`)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      setSelectedUsers(new Set());
    },
  });

  // Change role mutation
  const changeRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      await api.put(`/admin/users/${userId}/role`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });

  const handleSelectUser = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedUsers.size === filteredUsers.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(filteredUsers.map((u) => u.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedUsers.size === 0) return;
    const confirmed = await confirm({
      title: 'Delete Users',
      message: `Are you sure you want to delete ${selectedUsers.size} users? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      bulkDeleteMutation.mutate(Array.from(selectedUsers));
    }
  };

  const handleDeleteUser = async (userId: string) => {
    const confirmed = await confirm({
      title: 'Delete User',
      message: 'Are you sure you want to delete this user?',
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      deleteMutation.mutate(userId);
    }
  };

  const handleChangeRole = async (userId: string, currentRole: string, newRole: string) => {
    if (newRole === currentRole) return;
    const confirmed = await confirm({
      title: 'Change Role',
      message: `Change user role from ${currentRole} to ${newRole}?`,
      confirmText: 'Change',
      variant: 'warning',
    });
    if (confirmed) {
      changeRoleMutation.mutate({ userId, role: newRole });
    }
  };

  const handleExport = () => {
    const csv = [
      ['Email', 'Username', 'Role', 'Created At'].join(','),
      ...filteredUsers.map((u) =>
        [u.email, u.username, u.role, new Date(u.createdAt).toLocaleDateString()].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-${Date.now()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            placeholder="Search by email or username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Role Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[var(--text-secondary)]" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="px-4 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
          >
            <option value="ALL">All Roles</option>
            <option value="USER">Users</option>
            <option value="ADMIN">Admins</option>
          </select>
        </div>

        {/* Export Button */}
        <button
          onClick={handleExport}
          disabled={filteredUsers.length === 0}
          className="px-4 py-2 bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Bulk Actions Bar */}
      {selectedUsers.size > 0 && (
        <div className="flex items-center justify-between p-4 bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)] rounded-lg">
          <span className="text-sm font-medium">
            {selectedUsers.size} user{selectedUsers.size > 1 ? 's' : ''} selected
          </span>
          <button
            onClick={handleBulkDelete}
            disabled={bulkDeleteMutation.isPending}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Selected</span>
          </button>
        </div>
      )}

      {/* Results Count */}
      <div className="text-sm text-[var(--text-secondary)]">
        Showing {filteredUsers.length} of {users.length} users
      </div>

      {/* Users Table */}
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            No users found
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-[var(--bg-primary)]">
              <tr>
                <th className="p-4 text-left">
                  <input
                    type="checkbox"
                    checked={selectedUsers.size === filteredUsers.length}
                    onChange={handleSelectAll}
                    className="w-4 h-4"
                  />
                </th>
                <th className="p-4 text-left text-sm font-semibold">Email</th>
                <th className="p-4 text-left text-sm font-semibold">Username</th>
                <th className="p-4 text-left text-sm font-semibold">Role</th>
                <th className="p-4 text-left text-sm font-semibold">Created</th>
                <th className="p-4 text-center text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bg-hover)]">
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedUsers.has(user.id)}
                      onChange={() => handleSelectUser(user.id)}
                      className="w-4 h-4"
                    />
                  </td>
                  <td className="p-4 text-sm">{user.email}</td>
                  <td className="p-4 text-sm">{user.username}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        user.role === 'ADMIN'
                          ? 'bg-purple-500/10 text-purple-500'
                          : 'bg-blue-500/10 text-blue-500'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-[var(--text-secondary)]">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-center gap-2">
                      <select
                        value={user.role}
                        onChange={(e) => handleChangeRole(user.id, user.role, e.target.value)}
                        disabled={changeRoleMutation.isPending}
                        className="px-3 py-1 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded text-sm hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
                        title="Change user role"
                      >
                        <option value="USER">USER</option>
                        <option value="CREATOR">CREATOR</option>
                        <option value="MODERATOR">MODERATOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                      {user.role === 'CREATOR' ? (
                        <button
                          onClick={() => setBanModal({ isOpen: true, user, action: 'ban', userType: 'creator' })}
                          className="p-2 hover:bg-red-500/10 text-red-500 rounded transition-colors"
                          title="Ban creator"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      ) : user.role === 'USER' ? (
                        <button
                          onClick={() => setBanModal({ isOpen: true, user, action: 'ban', userType: 'user' })}
                          className="p-2 hover:bg-red-500/10 text-red-500 rounded transition-colors"
                          title="Ban user"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      ) : null}
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={deleteMutation.isPending}
                        className="p-2 hover:bg-red-500/10 text-red-500 rounded transition-colors"
                        title="Delete user"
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
      {banModal.isOpen && banModal.user && (
        <BanUserModal
          user={banModal.user}
          isOpen={banModal.isOpen}
          onClose={() => setBanModal({ isOpen: false, user: null, action: 'ban', userType: 'user' })}
          action={banModal.action}
          userType={banModal.userType}
        />
      )}
    </div>
  );
}
