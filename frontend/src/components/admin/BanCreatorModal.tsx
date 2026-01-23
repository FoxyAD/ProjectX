/**
 * Advanced Ban Creator Modal
 * 
 * Features:
 * - Temporary ban (1d, 7d, 30d, 90d, custom)
 * - Permanent ban
 * - Mandatory reason (min 10 characters)
 * - Ban history display
 */

'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Ban, Clock, AlertCircle } from 'lucide-react';
import api from '@/lib/api';
import { safeParseInt } from '@/lib/utils';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';

interface BanCreatorModalProps {
  creator: {
    id: string;
    username: string;
    email: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

export function BanCreatorModal({ creator, isOpen, onClose }: BanCreatorModalProps) {
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [banType, setBanType] = useState<'temporary' | 'permanent'>('temporary');
  const [duration, setDuration] = useState<string>('7'); // days
  const [reason, setReason] = useState('');
  const [customDuration, setCustomDuration] = useState('');

  const banMutation = useMutation({
    mutationFn: async () => {
      const endpoint = `/admin/creators/${creator.id}/ban`;
      const payload: { reason: string; duration?: number; type: string } = { reason, type: banType };

      if (banType === 'temporary') {
        const days = duration === 'custom'
          ? safeParseInt(customDuration, 0)
          : safeParseInt(duration, 7);
        payload.duration = days;
      }

      await api.post(endpoint, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'creators'] });
      showToast.success(`Creator ${banType === 'permanent' ? 'permanently' : 'temporarily'} banned successfully!`);
      onClose();
      setReason('');
      setBanType('temporary');
      setDuration('7');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to ban creator');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (reason.trim().length < 10) {
      showToast.error('Reason must be at least 10 characters');
      return;
    }

    if (banType === 'temporary') {
      const days = duration === 'custom'
        ? safeParseInt(customDuration, 0)
        : safeParseInt(duration, 7);
      if (days < 1) {
        showToast.error('Please provide a valid duration');
        return;
      }
    }

    const confirmed = await confirm({
      title: banType === 'permanent' ? 'Permanent Ban' : 'Temporary Ban',
      message: `Are you sure you want to ${banType === 'permanent' ? 'PERMANENTLY' : 'temporarily'} ban ${creator.username}?`,
      confirmText: 'Ban User',
      variant: 'danger',
    });

    if (confirmed) {
      banMutation.mutate();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-[var(--bg-secondary)] rounded-xl max-w-lg w-full border border-[var(--bg-hover)]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--bg-hover)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
              <Ban className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Ban Creator</h3>
              <p className="text-sm text-[var(--text-secondary)]">{creator.username}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Ban Type Selection */}
          <div>
            <label className="block text-sm font-semibold mb-3">Ban Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBanType('temporary')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  banType === 'temporary'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10'
                    : 'border-[var(--bg-hover)] hover:border-[var(--accent-primary)]/50'
                }`}
              >
                <Clock className="w-6 h-6 mx-auto mb-2 text-[var(--accent-primary)]" />
                <div className="font-semibold text-sm">Temporary</div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">Set duration</div>
              </button>
              <button
                type="button"
                onClick={() => setBanType('permanent')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  banType === 'permanent'
                    ? 'border-red-500 bg-red-500/10'
                    : 'border-[var(--bg-hover)] hover:border-red-500/50'
                }`}
              >
                <Ban className="w-6 h-6 mx-auto mb-2 text-red-500" />
                <div className="font-semibold text-sm">Permanent</div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">No expiry</div>
              </button>
            </div>
          </div>

          {/* Duration (only for temporary) */}
          {banType === 'temporary' && (
            <div>
              <label className="block text-sm font-semibold mb-3">Duration</label>
              <div className="grid grid-cols-2 gap-3 mb-3">
                {['1', '7', '30', '90'].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDuration(days)}
                    className={`px-4 py-2 rounded-lg border transition-colors ${
                      duration === days
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                        : 'border-[var(--bg-hover)] hover:border-[var(--accent-primary)]/50'
                    }`}
                  >
                    {days} {days === '1' ? 'day' : 'days'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDuration('custom')}
                className={`w-full px-4 py-2 rounded-lg border transition-colors ${
                  duration === 'custom'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                    : 'border-[var(--bg-hover)] hover:border-[var(--accent-primary)]/50'
                }`}
              >
                Custom Duration
              </button>
              {duration === 'custom' && (
                <input
                  type="number"
                  min="1"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  placeholder="Enter days"
                  className="w-full mt-3 px-4 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] focus:outline-none"
                />
              )}
            </div>
          )}

          {/* Reason */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Reason <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why you are banning this creator (minimum 10 characters)"
              rows={4}
              className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] focus:outline-none resize-none"
              required
            />
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-[var(--text-secondary)]">
                {reason.length < 10 ? `${10 - reason.length} characters needed` : 'Valid reason ✓'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">{reason.length}/500</p>
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-red-400 mb-1">Warning</p>
              <p className="text-red-400/80">
                {banType === 'permanent'
                  ? 'This creator will be permanently banned and will not be able to access their account or upload content.'
                  : `This creator will be banned for ${duration === 'custom' ? customDuration || '0' : duration} days and will not be able to upload or manage content during this period.`}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-[var(--bg-hover)]">
            <button
              type="button"
              onClick={onClose}
              disabled={banMutation.isPending}
              className="flex-1 px-4 py-3 bg-[var(--bg-hover)] hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={banMutation.isPending || reason.length < 10}
              className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 font-semibold"
            >
              {banMutation.isPending ? 'Banning...' : `Ban ${banType === 'permanent' ? 'Permanently' : 'Temporarily'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
