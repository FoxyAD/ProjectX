/**
 * Tag Management Advanced
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, Trash2, X } from 'lucide-react';
import api from '@/lib/api';
import { useConfirm } from '@/components/ConfirmModal';

interface Tag {
  id: string;
  name: string;
  slug: string;
  videoCount?: number;
}

export function TagManagementAdvanced() {
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());

  const { data: tags = [], isLoading } = useQuery({
    queryKey: ['admin', 'tags'],
    queryFn: async () => {
      const { data } = await api.get('/tags');
      return data;
    },
  });

  const filteredTags = tags.filter((tag: Tag) =>
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      await api.post('/tags', { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tags'] });
      setShowModal(false);
      setNewTagName('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/tags/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tags'] });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => api.delete(`/tags/${id}`)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tags'] });
      setSelectedTags(new Set());
    },
  });

  const handleSelectTag = (tagId: string) => {
    const newSelected = new Set(selectedTags);
    if (newSelected.has(tagId)) {
      newSelected.delete(tagId);
    } else {
      newSelected.add(tagId);
    }
    setSelectedTags(newSelected);
  };

  const handleBulkDelete = async () => {
    if (selectedTags.size === 0) return;
    const confirmed = await confirm({
      title: 'Delete Tags',
      message: `Delete ${selectedTags.size} tags?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      bulkDeleteMutation.mutate(Array.from(selectedTags));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            placeholder="Search tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white rounded-lg flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Tag
        </button>
      </div>

      {selectedTags.size > 0 && (
        <div className="flex items-center justify-between p-4 bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)] rounded-lg">
          <span className="text-sm font-medium">{selectedTags.size} tags selected</span>
          <button onClick={handleBulkDelete} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            Delete Selected
          </button>
        </div>
      )}

      <div className="text-sm text-[var(--text-secondary)]">{filteredTags.length} tags</div>

      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {filteredTags.map((tag: Tag) => (
              <div key={tag.id} className="flex items-center gap-2 px-3 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg hover:border-[var(--accent-primary)] transition-colors">
                <input
                  type="checkbox"
                  checked={selectedTags.has(tag.id)}
                  onChange={() => handleSelectTag(tag.id)}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">{tag.name}</span>
                <span className="text-xs text-[var(--text-secondary)]">({tag.videoCount || 0})</span>
                <button
                  onClick={async () => {
                    const confirmed = await confirm({ title: 'Delete Tag', message: 'Delete this tag?', confirmText: 'Delete', variant: 'danger' });
                    if (confirmed) deleteMutation.mutate(tag.id);
                  }}
                  className="ml-2 text-red-500 hover:text-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-[var(--bg-secondary)] rounded-xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Add Tag</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-[var(--bg-hover)] rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(newTagName); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tag Name</label>
                <input
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  className="w-full px-4 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)]"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 bg-[var(--bg-hover)] hover:bg-[var(--bg-primary)] rounded-lg">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white rounded-lg">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
