import { useState } from 'react';
import { FolderTree, Plus, Trash2, Edit2, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useConfirm } from '@/components/ConfirmModal';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  videoCount: number;
  isActive: boolean;
}

export function CategoryManagement() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories');
      return data as Category[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      await api.post('/categories', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      setShowCreateForm(false);
      setFormData({ name: '', description: '' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (categoryId: string) => {
      await api.delete(`/categories/${categoryId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name.trim()) {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = async (categoryId: string, name: string) => {
    const confirmed = await confirm({
      title: 'Delete Category',
      message: `Delete category "${name}"? Videos will not be deleted.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      deleteMutation.mutate(categoryId);
    }
  };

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
          <h2 className="text-xl font-bold mb-1">Category Management</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Organize videos into categories
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Category
        </button>
      </div>

      {showCreateForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-[var(--bg-elevated)] rounded-lg">
          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-sm"
                placeholder="Enter category name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description (Optional)</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-sm resize-none"
                rows={3}
                placeholder="Enter description"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
              >
                {createMutation.isPending ? 'Creating...' : 'Create'}
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {!categories || categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <FolderTree className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-sm text-[var(--text-secondary)]">No categories yet</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between p-4 bg-[var(--bg-elevated)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <FolderTree className="w-5 h-5 text-[var(--accent-primary)]" />
                  <div>
                    <h3 className="font-medium">{category.name}</h3>
                    {category.description && (
                      <p className="text-xs text-[var(--text-secondary)] mt-1">{category.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-[var(--text-secondary)]">
                        {category.videoCount} videos
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">
                        /{category.slug}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(category.id, category.name)}
                disabled={deleteMutation.isPending}
                className="p-2 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                title="Delete Category"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
