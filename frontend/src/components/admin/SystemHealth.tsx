import { Activity, Cpu, HardDrive, Clock, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export function SystemHealth() {
  const { data: health, isLoading } = useQuery({
    queryKey: ['admin', 'health'],
    queryFn: async () => {
      const { data } = await api.get('/admin/health');
      return data;
    },
    refetchInterval: 10000, // Refresh every 10s
  });

  if (isLoading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" /></div>;
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${mins}m`;
  };

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-1">System Health</h2>
        <p className="text-xs text-[var(--text-secondary)]">Monitor system status and performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-[var(--bg-elevated)] rounded-xl">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-[rgba(34,211,238,0.1)] rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <span className={`text-xs font-medium ${health?.status === 'healthy' ? 'text-green-500' : 'text-red-500'}`}>
              {health?.status || 'Unknown'}
            </span>
          </div>
          <h3 className="text-lg font-bold">System Status</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Backend is {health?.status}</p>
        </div>

        <div className="p-5 bg-[var(--bg-elevated)] rounded-xl">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-[rgba(34,211,238,0.1)] rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
          </div>
          <h3 className="text-lg font-bold">{formatUptime(health?.uptime || 0)}</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Uptime</p>
        </div>

        <div className="p-5 bg-[var(--bg-elevated)] rounded-xl">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-[rgba(34,211,238,0.1)] rounded-lg flex items-center justify-center">
              <Cpu className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
          </div>
          <h3 className="text-lg font-bold">{formatBytes(health?.memory?.used || 0)}</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Memory Used / {formatBytes(health?.memory?.total || 0)}</p>
        </div>

        <div className="p-5 bg-[var(--bg-elevated)] rounded-xl">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-[rgba(34,211,238,0.1)] rounded-lg flex items-center justify-center">
              <HardDrive className="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
          </div>
          <h3 className="text-lg font-bold">{health?.version || 'N/A'}</h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Node Version</p>
        </div>
      </div>
    </div>
  );
}
