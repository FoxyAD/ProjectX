'use client';

import { useState } from 'react';
import { X, Flag, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoId: string;
  videoTitle: string;
}

const REPORT_REASONS = [
  { value: 'spam', label: 'Spam or misleading', icon: AlertTriangle },
  { value: 'copyright', label: 'Copyright infringement', icon: Flag },
  { value: 'inappropriate', label: 'Inappropriate content', icon: AlertTriangle },
  { value: 'violence', label: 'Violence or harmful content', icon: AlertTriangle },
  { value: 'other', label: 'Other', icon: Flag },
];

export default function ReportModal({ isOpen, onClose, videoId, videoTitle }: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!selectedReason) {
      toast.error('Please select a reason');
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post('/user-reports', {
        videoId,
        reason: selectedReason,
        description: additionalInfo || undefined,
      });

      toast.success('Report submitted successfully');
      onClose();
      setSelectedReason('');
      setAdditionalInfo('');
    } catch (error: any) {
      if (error.response?.status === 401) {
        toast.error('Please login to report videos');
      } else {
        toast.error('Failed to submit report');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-2xl p-6 w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Flag className="w-6 h-6 text-[var(--accent-primary)]" />
            <h2 className="text-xl font-bold">Report Video</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Title */}
        <div className="mb-6 p-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg">
          <p className="text-sm text-[var(--text-secondary)] mb-1">Reporting:</p>
          <p className="text-sm font-medium line-clamp-2">{videoTitle}</p>
        </div>

        {/* Reasons */}
        <div className="mb-6">
          <p className="text-sm font-medium mb-3">Select a reason:</p>
          <div className="space-y-2">
            {REPORT_REASONS.map((reason) => (
              <button
                key={reason.value}
                onClick={() => setSelectedReason(reason.value)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all ${
                  selectedReason === reason.value
                    ? 'bg-[var(--accent-primary)]/10 border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-primary)] border-[var(--bg-hover)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <reason.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{reason.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Additional Info */}
        <div className="mb-6">
          <label className="text-sm font-medium mb-2 block">
            Additional information (optional)
          </label>
          <textarea
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            placeholder="Provide more details about your report..."
            className="w-full h-24 px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-sm resize-none focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
            maxLength={500}
          />
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            {additionalInfo.length}/500 characters
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 h-11 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg font-medium hover:bg-[var(--bg-hover)] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !selectedReason}
            className="flex-1 h-11 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg font-medium text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </div>
    </div>
  );
}
