/**
 * Warning Modal - Send notification to creator
 * 
 * Features:
 * - Send warning to creator about content violation
 * - Strike system (3 warnings = auto-ban)
 * - Pre-defined warning templates
 * - Custom warning message
 */

'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, AlertTriangle, Send } from 'lucide-react';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { useConfirm } from '@/components/ConfirmModal';

interface WarningModalProps {
  creator: {
    id: string;
    username: string;
    email: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

const WARNING_TEMPLATES = [
  {
    id: 'copyright',
    title: 'Copyright Violation',
    message: 'Your content has been flagged for potential copyright infringement. Please ensure you have the rights to all content you upload.',
  },
  {
    id: 'inappropriate',
    title: 'Inappropriate Content',
    message: 'Your content violates our community guidelines regarding appropriate content. Please review our content policy.',
  },
  {
    id: 'spam',
    title: 'Spam/Misleading',
    message: 'Your content has been identified as spam or contains misleading information. Please ensure your content is genuine and accurate.',
  },
  {
    id: 'harassment',
    title: 'Harassment/Bullying',
    message: 'Your content contains harassment or bullying. This behavior is not tolerated on our platform.',
  },
  {
    id: 'custom',
    title: 'Custom Warning',
    message: '',
  },
];

export function WarningModal({ creator, isOpen, onClose }: WarningModalProps) {
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [selectedTemplate, setSelectedTemplate] = useState('copyright');
  const [customMessage, setCustomMessage] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high'>('medium');

  const warningMutation = useMutation({
    mutationFn: async () => {
      const template = WARNING_TEMPLATES.find((t) => t.id === selectedTemplate);
      const message = selectedTemplate === 'custom' ? customMessage : template?.message || '';

      await api.post(`/admin/creators/${creator.id}/warning`, {
        type: selectedTemplate,
        message,
        severity,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'creators'] });
      showToast.success('Warning sent successfully to creator!');
      onClose();
      setSelectedTemplate('copyright');
      setCustomMessage('');
      setSeverity('medium');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to send warning');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedTemplate === 'custom' && customMessage.trim().length < 20) {
      showToast.error('Custom warning must be at least 20 characters');
      return;
    }

    const confirmed = await confirm({
      title: 'Send Warning',
      message: `Send ${severity} severity warning to ${creator.username}?`,
      confirmText: 'Send Warning',
      cancelText: 'Cancel',
      variant: 'warning',
    });

    if (confirmed) {
      warningMutation.mutate();
    }
  };

  if (!isOpen) return null;

  const currentTemplate = WARNING_TEMPLATES.find((t) => t.id === selectedTemplate);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-[var(--bg-secondary)] rounded-xl max-w-2xl w-full border border-[var(--bg-hover)] max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--bg-hover)] sticky top-0 bg-[var(--bg-secondary)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Send Warning</h3>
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
          {/* Warning Template */}
          <div>
            <label className="block text-sm font-semibold mb-3">Warning Type</label>
            <div className="grid grid-cols-2 gap-3">
              {WARNING_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setSelectedTemplate(template.id)}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${
                    selectedTemplate === template.id
                      ? 'border-yellow-500 bg-yellow-500/10'
                      : 'border-[var(--bg-hover)] hover:border-yellow-500/50'
                  }`}
                >
                  <div className="font-semibold text-sm">{template.title}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Severity */}
          <div>
            <label className="block text-sm font-semibold mb-3">Severity</label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSeverity('low')}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  severity === 'low'
                    ? 'border-green-500 bg-green-500/10 text-green-400'
                    : 'border-[var(--bg-hover)] hover:border-green-500/50'
                }`}
              >
                Low
              </button>
              <button
                type="button"
                onClick={() => setSeverity('medium')}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  severity === 'medium'
                    ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400'
                    : 'border-[var(--bg-hover)] hover:border-yellow-500/50'
                }`}
              >
                Medium
              </button>
              <button
                type="button"
                onClick={() => setSeverity('high')}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  severity === 'high'
                    ? 'border-red-500 bg-red-500/10 text-red-400'
                    : 'border-[var(--bg-hover)] hover:border-red-500/50'
                }`}
              >
                High
              </button>
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-semibold mb-2">Warning Message</label>
            {selectedTemplate === 'custom' ? (
              <textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Enter your custom warning message (minimum 20 characters)"
                rows={6}
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-yellow-500 focus:outline-none resize-none"
                required
              />
            ) : (
              <div className="p-4 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg">
                <p className="text-sm text-[var(--text-secondary)]">{currentTemplate?.message}</p>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-yellow-400 mb-1">Strike System</p>
              <p className="text-yellow-400/80">
                This warning will be recorded in the creator's account. After 3 warnings, the creator may face temporary or permanent ban.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-[var(--bg-hover)]">
            <button
              type="button"
              onClick={onClose}
              disabled={warningMutation.isPending}
              className="flex-1 px-4 py-3 bg-[var(--bg-hover)] hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={warningMutation.isPending || (selectedTemplate === 'custom' && customMessage.length < 20)}
              className="flex-1 px-4 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors disabled:opacity-50 font-semibold flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {warningMutation.isPending ? 'Sending...' : 'Send Warning'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
