'use client';

import { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';

interface EditVideoModalProps {
  video: {
    id: string;
    title: string;
    description: string;
  };
  onClose: () => void;
}

export function EditVideoModal({ video, onClose }: EditVideoModalProps) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(video.title);
  const [description, setDescription] = useState(video.description || '');

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async () => {
      await api.put(`/videos/${video.id}`, {
        title,
        description,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-videos'] });
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      showToast.success('Video updated successfully!');
      onClose();
    },
    onError: (error: any) => {
      showToast.error(error.response?.data?.message || 'Failed to update video');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div 
        className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Edit Video</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={200}
              className="w-full px-4 py-2 bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
              placeholder="Enter video title"
            />
            <div className="text-xs text-[var(--text-muted)] mt-1">
              {title.length}/200 characters
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={5000}
              rows={6}
              className="w-full px-4 py-2 bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors resize-none"
              placeholder="Enter video description"
            />
            <div className="text-xs text-[var(--text-muted)] mt-1">
              {description.length}/5000 characters
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={updateMutation.isPending}
              className="px-4 py-2 bg-[var(--bg-hover)] hover:bg-[var(--bg-elevated)] rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending || !title.trim()}
              className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
