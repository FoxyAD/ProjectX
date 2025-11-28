'use client';

import { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface RejectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
  title: string; // "video" or "comment"
  itemTitle?: string; // Title of the item being rejected
}

export function RejectModal({ isOpen, onClose, onSubmit, title, itemTitle }: RejectModalProps) {
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(reason);
    setReason('');
    onClose();
  };

  const handleClose = () => {
    setReason('');
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={handleClose}
    >
      <div 
        className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6 w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/10 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Reject {title}</h2>
              {itemTitle && (
                <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-1">
                  {itemTitle}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Reason for rejection (optional)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              rows={4}
              className="w-full px-4 py-3 bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors resize-none"
              placeholder="Explain why this content is being rejected..."
            />
            <div className="text-xs text-[var(--text-muted)] mt-1 text-right">
              {reason.length}/500 characters
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 bg-[var(--bg-hover)] hover:bg-[var(--bg-elevated)] rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
            >
              Reject {title}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
