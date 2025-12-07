import { useState } from 'react';
import { Tag, Plus, Trash2, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useConfirm } from '@/components/ConfirmModal';

interface TagItem {
  id: string;
  name: string;
  slug: string;
  videoCount: number;
}

export function TagManagement() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [tagName, setTagName] = useState('');
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();

  const { data: tags, isLoading } = useQuery({
    queryKey: ['admin', 'tags'],
    queryFn: async () => {
      const { data } = await api.get('/tags');
      return data as TagItem[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      await api.post('/tags', { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tags'] });
      setShowCreateForm(false);
      setTagName('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (tagId: string) => {
      await api.delete(`/tags/${tagId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tags'] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold mb-1">Tag Management</h2>
          <p className="text-xs text-[var(--text-secondary)]">Manage video tags</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Tag
        </button>
      </div>

      {showCreateForm && (
        <form onSubmit={(e) => { e.preventDefault(); if (tagName.trim()) createMutation.mutate(tagName); }} className="mb-6 p-4 bg-[var(--bg-elevated)] rounded-lg">
          <div className="flex gap-2">
            <input
              type="text"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              className="flex-1 px-3 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-sm"
              placeholder="Enter tag name"
              required
            />
            <button type="submit" disabled={createMutation.isPending} className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium text-sm">
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </button>
            <button type="button" onClick={() => setShowCreateForm(false)} className="px-4 py-2 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] rounded-lg text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      {!tags || tags.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Tag className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-sm text-[var(--text-secondary)]">No tags yet</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <div key={tag.id} className="flex items-center gap-2 px-3 py-2 bg-[var(--bg-elevated)] rounded-lg">
              <span className="text-sm">{tag.name}</span>
              <span className="text-xs text-[var(--text-muted)]">({tag.videoCount})</span>
              <button onClick={async () => { const confirmed = await confirm({ title: 'Delete Tag', message: `Delete tag "${tag.name}"?`, confirmText: 'Delete', variant: 'danger' }); if (confirmed) deleteMutation.mutate(tag.id); }} className="p-1 hover:bg-red-500/10 rounded">
                <Trash2 className="w-3 h-3 text-red-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
