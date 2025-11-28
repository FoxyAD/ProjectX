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

import { Users, Video, CheckCircle, Clock } from 'lucide-react';

/**
 * Dashboard statistics interface
 */
interface DashboardStats {
  totalUsers: number;
  totalVideos: number;
  readyVideos: number;
  processingVideos: number;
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
    },
    {
      title: 'Total Videos',
      value: stats?.totalVideos || 0,
      icon: Video,
      badge: 'Total',
      badgeColor: 'text-[var(--text-muted)]',
    },
    {
      title: 'Ready to Play',
      value: stats?.readyVideos || 0,
      icon: CheckCircle,
      badge: 'Ready',
      badgeColor: 'text-green-500',
    },
    {
      title: 'In Progress',
      value: stats?.processingVideos || 0,
      icon: Clock,
      badge: 'Processing',
      badgeColor: 'text-yellow-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-5 hover:border-[var(--accent-primary)] transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 bg-[rgba(34,211,238,0.1)] rounded-lg flex items-center justify-center">
                <Icon className="w-5 h-5 text-[var(--accent-primary)]" />
              </div>
              <span className={`text-xs font-medium ${card.badgeColor}`}>
                {card.badge}
              </span>
            </div>
            <h3 className="text-2xl font-bold mb-1">
              {isLoading ? '...' : card.value.toLocaleString()}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">{card.title}</p>
          </div>
        );
      })}
    </div>
  );
}
