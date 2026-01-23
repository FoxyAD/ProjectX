/**
 * Comment Moderation Advanced
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Filter, Trash2, Check, X, Eye } from 'lucide-react';
import api from '@/lib/api';
import { useConfirm } from '@/components/ConfirmModal';

interface Comment {
  id: string;
  content: string;
  userId: string;
  videoId: string;
  parentId: string | null;
  userUsername: string;
  userEmail: string;
  videoTitle: string;
  createdAt: string;
  updatedAt: string;
}

export function CommentModerationAdvanced() {
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL'>('ALL');
  const [selectedComments, setSelectedComments] = useState<Set<string>>(new Set());

  const { data: commentsData, isLoading, isError } = useQuery({
    queryKey: ['admin', 'comments'],
    queryFn: async () => {
      const { data } = await api.get('/admin/comments', {
        params: { limit: 100, offset: 0 },
      });
      return data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const comments = commentsData?.comments || [];

  const filteredComments = comments.filter((comment: Comment) => {
    const matchesSearch =
      searchQuery === '' ||
      comment.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comment.userUsername.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comment.videoTitle.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch;
  });

  const deleteMutation = useMutation({
    mutationFn: async (commentId: string) => {
      await api.delete(`/admin/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'comments'] });
      setSelectedComments(new Set());
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (commentIds: string[]) => {
      await Promise.all(commentIds.map((id) => api.delete(`/admin/comments/${id}`)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'comments'] });
      setSelectedComments(new Set());
    },
  });

  const handleSelectComment = (commentId: string) => {
    const newSelected = new Set(selectedComments);
    if (newSelected.has(commentId)) {
      newSelected.delete(commentId);
    } else {
      newSelected.add(commentId);
    }
    setSelectedComments(newSelected);
  };

  const handleBulkDelete = async () => {
    if (selectedComments.size === 0) return;
    const confirmed = await confirm({
      title: 'Delete Comments',
      message: `Delete ${selectedComments.size} comments?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (confirmed) {
      bulkDeleteMutation.mutate(Array.from(selectedComments));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            placeholder="Search comments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[var(--text-secondary)]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-2 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)]"
          >
            <option value="ALL">All Comments</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
          </select>
        </div>
      </div>

      {selectedComments.size > 0 && (
        <div className="flex items-center justify-between p-4 bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)] rounded-lg">
          <span className="text-sm font-medium">{selectedComments.size} selected</span>
          <button onClick={handleBulkDelete} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            Delete Selected
          </button>
        </div>
      )}

      <div className="text-sm text-[var(--text-secondary)]">{filteredComments.length} comments</div>

      <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            Failed to load comments. Please check backend connection.
          </div>
        ) : filteredComments.length === 0 ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">
            No comments found
          </div>
        ) : (
          <div className="divide-y divide-[var(--bg-hover)]">
            {filteredComments.map((comment: Comment) => (
              <div key={comment.id} className="p-4 hover:bg-[var(--bg-hover)] transition-colors">
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={selectedComments.has(comment.id)}
                    onChange={() => handleSelectComment(comment.id)}
                    className="w-4 h-4 mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium">{comment.userUsername}</span>
                      <span className="text-xs text-[var(--text-secondary)]">on</span>
                      <span className="text-sm text-[var(--accent-primary)]">{comment.videoTitle}</span>
                    </div>
                    <p className="text-sm mb-2">{comment.content}</p>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {new Date(comment.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        const confirmed = await confirm({ title: 'Delete Comment', message: 'Delete this comment?', confirmText: 'Delete', variant: 'danger' });
                        if (confirmed) deleteMutation.mutate(comment.id);
                      }}
                      className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded transition-colors"
                      title="Delete comment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
