import { useState } from 'react';
import { Download, Plus, Loader2, CheckCircle, AlertCircle, Clock, Trash2, RefreshCw, Pause, Play, FileText } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

const SUPPORTED_SITES = [
  'pornhub.com',
  'xvideos.com',
  'xhamster.com',
  'redtube.com',
  'youporn.com',
  'tube8.com',
  'spankbang.com',
  'direct URLs (.mp4, .webm)',
];

export function GrabberManagement() {
  const [showForm, setShowForm] = useState(false);
  const [sourceUrl, setSourceUrl] = useState('');
  const [batchMode, setBatchMode] = useState(false);
  const [batchUrls, setBatchUrls] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'processing' | 'completed' | 'failed'>('all');
  const queryClient = useQueryClient();

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['admin', 'grab-jobs'],
    queryFn: async () => {
      const { data } = await api.get('/grab-jobs', { params: { limit: 50 } });
      return data.jobs || [];
    },
  });

  const createJobMutation = useMutation({
    mutationFn: async (url: string) => {
      await api.post('/grab-jobs', { sourceUrl: url });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'grab-jobs'] });
      setShowForm(false);
      setSourceUrl('');
      setBatchUrls('');
    },
  });

  const retryJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      await api.post(`/grab-jobs/${jobId}/retry`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'grab-jobs'] });
    },
  });

  const handleBatchSubmit = () => {
    const urls = batchUrls.split('\n').filter(u => u.trim());
    urls.forEach(url => {
      if (url.trim()) createJobMutation.mutate(url.trim());
    });
  };

  const getStatusBadge = (status: string) => {
    const badges: any = {
      completed: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
      processing: { icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
      failed: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
    };
    const badge = badges[status] || badges.processing;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs ${badge.bg} ${badge.color}`}>
        <Icon className="w-3 h-3" /> {status}
      </span>
    );
  };

  if (isLoading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" /></div>;
  }

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold mb-1">Grabber Management</h2>
          <p className="text-xs text-[var(--text-secondary)]">Download videos from external URLs</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-semibold text-sm transition-all">
          <Plus className="w-4 h-4" /> New Job
        </button>
      </div>

      {showForm && (
        <div className="mb-6 p-6 bg-[var(--bg-elevated)] rounded-lg border border-[var(--bg-hover)]">
          {/* Mode Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setBatchMode(false)}
              className={`px-6 py-3 rounded-lg font-semibold text-sm transition-all ${
                !batchMode
                  ? 'bg-[var(--accent-primary)] text-black'
                  : 'bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              Single URL
            </button>
            <button
              onClick={() => setBatchMode(true)}
              className={`px-6 py-3 rounded-lg font-semibold text-sm transition-all ${
                batchMode
                  ? 'bg-[var(--accent-primary)] text-black'
                  : 'bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              Batch Mode
            </button>
          </div>

          {/* Supported Sites */}
          <div className="mb-4 p-3 bg-[var(--bg-primary)] rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-[var(--accent-primary)]" />
              <span className="text-xs font-semibold">Supported Sites:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_SITES.map((site) => (
                <span key={site} className="px-2 py-1 bg-[var(--bg-elevated)] rounded text-xs">
                  {site}
                </span>
              ))}
            </div>
          </div>

          {/* Form */}
          {!batchMode ? (
            <form onSubmit={(e) => { e.preventDefault(); if (sourceUrl.trim()) createJobMutation.mutate(sourceUrl); }}>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  className="flex-1 h-12 px-4 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] outline-none transition-all"
                  placeholder="https://pornhub.com/view_video.php?viewkey=xxxxx"
                  required
                />
                <button
                  type="submit"
                  disabled={createJobMutation.isPending}
                  className="px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-semibold text-sm disabled:opacity-50 transition-all"
                >
                  {createJobMutation.isPending ? 'Creating...' : 'Start Grab'}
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
          ) : (
            <div>
              <textarea
                value={batchUrls}
                onChange={(e) => setBatchUrls(e.target.value)}
                className="w-full px-4 py-3 bg-[var(--bg-secondary)] border border-transparent rounded-lg text-base focus:border-[var(--accent-primary)] focus:shadow-[var(--shadow-accent)] outline-none resize-none transition-all"
                rows={8}
                placeholder="Paste multiple URLs (one per line):\nhttps://pornhub.com/view_video.php?viewkey=xxx\nhttps://xvideos.com/video12345\nhttps://example.com/video.mp4"
              />
              <div className="flex gap-2 mt-3">
                <button
                  onClick={handleBatchSubmit}
                  disabled={createJobMutation.isPending || !batchUrls.trim()}
                  className="px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-semibold text-sm disabled:opacity-50 transition-all"
                >
                  {createJobMutation.isPending ? 'Creating Jobs...' : `Start ${batchUrls.split('\n').filter(u => u.trim()).length} Jobs`}
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--bg-hover)] rounded-lg text-sm transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter */}
      {jobs && jobs.length > 0 && (
        <div className="flex gap-2 mb-4">
          {(['all', 'pending', 'processing', 'completed', 'failed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterStatus === status
                  ? 'bg-[var(--accent-primary)] text-black'
                  : 'bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
              {status !== 'all' && (
                <span className="ml-1 opacity-70">
                  ({jobs.filter((j: any) => j.status === status).length})
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Jobs List */}
      {!jobs || jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Download className="w-16 h-16 text-[var(--text-muted)] mb-4" />
          <p className="text-sm text-[var(--text-secondary)] mb-1">No grab jobs yet</p>
          <p className="text-xs text-[var(--text-muted)]">Click "New Job" to start downloading videos</p>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs
            .filter((job: any) => filterStatus === 'all' || job.status === filterStatus)
            .map((job: any) => (
            <div key={job.id} className="p-4 bg-[var(--bg-elevated)] rounded-lg border border-[var(--bg-hover)]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium line-clamp-1 mb-1">{job.sourceUrl}</div>
                  <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                    <span>{new Date(job.createdAt).toLocaleString()}</span>
                    {job.progress && (
                      <span className="text-[var(--accent-primary)]">{job.progress}%</span>
                    )}
                  </div>
                  {job.error && (
                    <div className="mt-2 text-xs text-red-500 bg-red-500/10 px-2 py-1 rounded">
                      {job.error}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(job.status)}
                  {job.status === 'failed' && (
                    <button
                      onClick={() => retryJobMutation.mutate(job.id)}
                      disabled={retryJobMutation.isPending}
                      className="p-2 hover:bg-[var(--bg-hover)] rounded-lg transition-all disabled:opacity-50"
                      title="Retry"
                    >
                      <RefreshCw className="w-4 h-4 text-[var(--accent-primary)]" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
