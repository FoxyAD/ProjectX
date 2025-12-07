'use client';

/**
 * Crawler Config Management Component
 * 
 * CRUD operations for auto-crawler configs
 * Reference: CODING_STANDARDS.md - Component structure
 */

import { useState } from 'react';
import { Settings, Plus, Play, Pause, Trash2, RefreshCw, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useConfirm } from '@/components/ConfirmModal';

interface CrawlerConfig {
  id: string;
  site: 'pornhub' | 'xhamster' | 'xvideos';
  status: 'active' | 'paused' | 'disabled';
  categoryUrl: string;
  localCategoryId?: string;
  maxVideosPerRun: number;
  cronSchedule: string;
  lastCrawledAt?: string;
  nextCrawlAt?: string;
  totalVideosGrabbed: number;
  createdAt: string;
}

const SITES = [
  { value: 'pornhub', label: 'Pornhub', color: '#FF9000' },
  { value: 'xhamster', label: 'xHamster', color: '#FF6600' },
  { value: 'xvideos', label: 'xVideos', color: '#E02000' },
];

const CRON_PRESETS = [
  { value: '0 */1 * * *', label: 'Every 1 hour' },
  { value: '0 */2 * * *', label: 'Every 2 hours' },
  { value: '0 */6 * * *', label: 'Every 6 hours' },
  { value: '0 */12 * * *', label: 'Every 12 hours' },
  { value: '0 0 * * *', label: 'Daily at midnight' },
  { value: '0 0 */2 * *', label: 'Every 2 days' },
];

export function CrawlerConfigManagement() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    site: 'pornhub' as const,
    categoryUrl: '',
    maxVideosPerRun: 50,
    cronSchedule: '0 */6 * * *',
  });
  const queryClient = useQueryClient();
  const { confirm } = useConfirm();

  // Fetch configs
  const { data: configs, isLoading, error } = useQuery({
    queryKey: ['admin', 'crawler-configs'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/admin/crawler/configs');
        return data.configs || [];
      } catch (err) {
        return []; // Return empty array on error to show UI
      }
    },
  });

  // Create config
  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await api.post('/admin/crawler/configs', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'crawler-configs'] });
      setShowForm(false);
      setFormData({
        site: 'pornhub',
        categoryUrl: '',
        maxVideosPerRun: 50,
        cronSchedule: '0 */6 * * *',
      });
    },
  });

  // Pause config
  const pauseMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.put(`/admin/crawler/configs/${id}/pause`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'crawler-configs'] });
    },
  });

  // Resume config
  const resumeMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.put(`/admin/crawler/configs/${id}/resume`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'crawler-configs'] });
    },
  });

  // Delete config
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/crawler/configs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'crawler-configs'] });
    },
  });

  // Manual trigger
  const triggerMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/admin/crawler/configs/${id}/trigger`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'crawler-configs'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'paused':
        return <Pause className="w-4 h-4 text-yellow-500" />;
      case 'disabled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-[var(--yt-text-secondary)]" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--yt-accent)]"></div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
      {/* Header with New Config Button */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold mb-1">Crawler Configurations</h2>
          <p className="text-xs text-[var(--text-secondary)]">Configure automatic video grabbing from external sites</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-semibold text-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Config</span>
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-6 bg-[var(--bg-elevated)] rounded-lg border border-[var(--bg-hover)]">
          <h3 className="text-lg font-semibold mb-4">Create Crawler Config</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Site Selection */}
            <div>
              <label className="block text-sm font-medium mb-2 text-[var(--text-secondary)]">Site</label>
              <select
                value={formData.site}
                onChange={(e) => setFormData({ ...formData, site: e.target.value as any })}
                className="w-full h-12 px-4 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] outline-none transition-all"
              >
                {SITES.map((site) => (
                  <option key={site.value} value={site.value}>
                    {site.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Max Videos */}
            <div>
              <label className="block text-sm font-medium mb-2 text-[var(--text-secondary)]">Max Videos Per Run</label>
              <input
                type="number"
                min="1"
                max="200"
                value={formData.maxVideosPerRun}
                onChange={(e) => setFormData({ ...formData, maxVideosPerRun: parseInt(e.target.value) })}
                className="w-full h-12 px-4 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] outline-none transition-all"
              />
            </div>

            {/* Category URL */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-[var(--text-secondary)]">Category URL</label>
              <input
                type="url"
                required
                value={formData.categoryUrl}
                onChange={(e) => setFormData({ ...formData, categoryUrl: e.target.value })}
                placeholder="https://pornhub.com/categories/milf"
                className="w-full h-12 px-4 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] outline-none transition-all"
              />
            </div>

            {/* Cron Schedule */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-[var(--text-secondary)]">Schedule</label>
              <select
                value={formData.cronSchedule}
                onChange={(e) => setFormData({ ...formData, cronSchedule: e.target.value })}
                className="w-full h-12 px-4 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] outline-none transition-all"
              >
                {CRON_PRESETS.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-semibold text-sm disabled:opacity-50 transition-all"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Config'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-6 py-3 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--bg-hover)] rounded-lg text-sm transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Configs List */}
      {!configs || configs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Settings className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-sm text-[var(--text-secondary)] mb-1">No crawler configs yet</p>
          <p className="text-xs text-[var(--text-muted)]">Click "New Config" to create your first auto-crawler</p>
        </div>
      ) : (
        <div className="space-y-3">
          {configs.map((config: CrawlerConfig) => (
            <div
              key={config.id}
              className="p-4 bg-[var(--bg-elevated)] rounded-lg border border-[var(--bg-hover)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {getStatusIcon(config.status)}
                    <span className="font-semibold text-sm capitalize">{config.site}</span>
                    <span className="text-xs text-[var(--text-secondary)] capitalize">• {config.status}</span>
                  </div>
                  
                  <div className="text-xs text-[var(--text-secondary)] line-clamp-1 mb-2">
                    {config.categoryUrl}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                    <span>Max: {config.maxVideosPerRun} videos</span>
                    <span>•</span>
                    <span>Grabbed: {config.totalVideosGrabbed}</span>
                    {config.nextCrawlAt && (
                      <>
                        <span>•</span>
                        <span>Next: {new Date(config.nextCrawlAt).toLocaleString()}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {/* Manual Trigger */}
                  <button
                    onClick={() => triggerMutation.mutate(config.id)}
                    disabled={triggerMutation.isPending}
                    className="p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-all disabled:opacity-50"
                    title="Trigger now"
                  >
                    <RefreshCw className="w-4 h-4 text-[var(--accent-primary)]" />
                  </button>

                  {/* Pause/Resume */}
                  {config.status === 'active' ? (
                    <button
                      onClick={() => pauseMutation.mutate(config.id)}
                      disabled={pauseMutation.isPending}
                      className="p-2 hover:bg-yellow-500/10 rounded-lg transition-colors disabled:opacity-50"
                      title="Pause"
                    >
                      <Pause className="w-4 h-4 text-yellow-500" />
                    </button>
                  ) : (
                    <button
                      onClick={() => resumeMutation.mutate(config.id)}
                      disabled={resumeMutation.isPending}
                      className="p-2 hover:bg-green-500/10 rounded-lg transition-colors disabled:opacity-50"
                      title="Resume"
                    >
                      <Play className="w-4 h-4 text-green-500" />
                    </button>
                  )}

                  {/* Delete */}
                  <button
                    onClick={async () => {
                      const confirmed = await confirm({
                        title: 'Delete Crawler Config',
                        message: 'Are you sure you want to delete this crawler config?',
                        confirmText: 'Delete',
                        variant: 'danger',
                      });
                      if (confirmed) {
                        deleteMutation.mutate(config.id);
                      }
                    }}
                    disabled={deleteMutation.isPending}
                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
