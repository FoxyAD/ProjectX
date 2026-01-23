/**
 * Ban User/Creator Modal Component
 * 
 * Professional modal for ban/unban actions
 * Per NEW_DESIGN_SYSTEM.md styling
 */

'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, AlertTriangle, Shield } from 'lucide-react';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';

interface BanUserModalProps {
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
  };
  isOpen: boolean;
  onClose: () => void;
  action: 'ban' | 'unban';
  userType: 'user' | 'creator';
}

export function BanUserModal({ user, isOpen, onClose, action, userType }: BanUserModalProps) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState('');

  const mutation = useMutation({
    mutationFn: async () => {
      const endpoint = userType === 'creator'
        ? `/admin/creators/${user.id}/${action}`
        : `/admin/users/${user.id}/${action}`;
      
      if (action === 'ban') {
        await api.post(endpoint, { reason });
      } else {
        await api.post(endpoint);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      onClose();
      setReason('');
    },
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (action === 'ban' && !reason.trim()) {
      showToast.error('Please provide a reason for banning');
      return;
    }
    mutation.mutate();
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[var(--bg-secondary)] rounded-xl shadow-2xl z-50 border border-[var(--bg-hover)]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--bg-hover)]">
          <div className="flex items-center gap-3">
            {action === 'ban' ? (
              <div className="w-10 h-10 bg-red-500/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
            ) : (
              <div className="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center">
                <Shield className="w-5 h-5 text-green-500" />
              </div>
            )}
            <h2 className="text-xl font-bold">
              {action === 'ban' ? 'Ban' : 'Unban'} {userType === 'creator' ? 'Creator' : 'User'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* User Info */}
          <div className="p-4 bg-[var(--bg-primary)] rounded-lg border border-[var(--bg-hover)]">
            <p className="text-sm text-[var(--text-secondary)] mb-1">
              {userType === 'creator' ? 'Creator' : 'User'}
            </p>
            <p className="font-medium">{user.username || user.email}</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">{user.email}</p>
          </div>

          {/* Warning/Info Message */}
          {action === 'ban' ? (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-sm text-red-500">
                <strong>Warning:</strong> This will {userType === 'creator' ? 'downgrade the creator to regular user and prevent uploads' : 'ban the user'}.
              </p>
            </div>
          ) : (
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <p className="text-sm text-green-500">
                This will {userType === 'creator' ? 'restore creator privileges' : 'unban the user'}.
              </p>
            </div>
          )}

          {/* Reason Input (for ban) */}
          {action === 'ban' && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Reason for ban *
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter the reason for banning this user..."
                rows={3}
                required
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors resize-none"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="flex-1 px-4 py-3 bg-[var(--bg-hover)] rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                action === 'ban'
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {mutation.isPending ? 'Processing...' : action === 'ban' ? 'Ban User' : 'Unban User'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
