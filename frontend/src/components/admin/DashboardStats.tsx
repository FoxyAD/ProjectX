/**
 * DashboardStats Component
 * 
 * Displays key statistics cards for admin dashboard per design specs.
 * Shows total users, videos, and processing status.
 * 
 * Features:
 * - Real-time stats display
 * - Loading skeleton states
 * - Icon-based visual indicators
 * - Responsive grid layout
 * 
 * @param stats - Dashboard statistics object
 * @param isLoading - Loading state for skeleton display
 * 
 * @example
 * ```tsx
 * <DashboardStats 
 *   stats={{ totalUsers: 1000, totalVideos: 500 }} 
 *   isLoading={false}
 * />
 * ```
 */

import { Users, Video, CheckCircle, Clock, AlertTriangle, HardDrive } from 'lucide-react';

/**
 * Dashboard statistics interface
 */
interface DashboardStats {
  totalUsers: number;
  totalVideos: number;
  readyVideos: number;
  processingVideos: number;
  failedVideos?: number;
  storageUsed?: string;
}

interface Props {
  stats: DashboardStats | undefined;
  isLoading: boolean;
}

export function DashboardStats({ stats, isLoading }: Props) {
  const statCards = [
    {
      title: 'Registered Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      badge: 'Total',
      badgeColor: 'text-[var(--text-muted)]',
      iconBg: 'bg-[rgba(34,211,238,0.1)]',
      iconColor: 'text-[var(--accent-primary)]',
    },
    {
      title: 'Total Videos',
      value: stats?.totalVideos || 0,
      icon: Video,
      badge: 'Total',
      badgeColor: 'text-[var(--text-muted)]',
      iconBg: 'bg-blue-500/10',
      iconColor: 'text-blue-500',
    },
    {
      title: 'Ready to Play',
      value: stats?.readyVideos || 0,
      icon: CheckCircle,
      badge: 'Ready',
      badgeColor: 'text-green-500',
      iconBg: 'bg-green-500/10',
      iconColor: 'text-green-500',
    },
    {
      title: 'Processing',
      value: stats?.processingVideos || 0,
      icon: Clock,
      badge: 'In Progress',
      badgeColor: 'text-yellow-500',
      iconBg: 'bg-yellow-500/10',
      iconColor: 'text-yellow-500',
    },
    {
      title: 'Failed Videos',
      value: stats?.failedVideos || 0,
      icon: AlertTriangle,
      badge: 'Needs Attention',
      badgeColor: 'text-red-500',
      iconBg: 'bg-red-500/10',
      iconColor: 'text-red-500',
    },
    {
      title: 'Storage Used',
      value: stats?.storageUsed || '0 GB',
      icon: HardDrive,
      badge: 'Disk',
      badgeColor: 'text-purple-500',
      iconBg: 'bg-purple-500/10',
      iconColor: 'text-purple-500',
      isString: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-4 hover:border-[var(--accent-primary)] transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${card.iconColor}`} />
              </div>
              <span className={`text-[10px] font-medium ${card.badgeColor}`}>
                {card.badge}
              </span>
            </div>
            <h3 className="text-xl font-bold mb-0.5">
              {isLoading ? '...' : (card as any).isString ? card.value : (card.value as number).toLocaleString()}
            </h3>
            <p className="text-[11px] text-[var(--text-secondary)]">{card.title}</p>
          </div>
        );
      })}
    </div>
  );
}
