/**
 * Recent Activity Component
 * Shows recent admin actions/events
 */

import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { 
  Video, 
  User, 
  FolderPlus, 
  Tag, 
  Trash2, 
  Edit, 
  Upload,
  Clock
} from 'lucide-react';
import api from '@/lib/api';

interface Activity {
  id: string;
  type: 'video_upload' | 'user_created' | 'category_created' | 'tag_created' | 'comment_created';
  description: string;
  user: string;
  timestamp: string;
}

export function RecentActivity() {
  const { data: activities = [], isLoading } = useQuery<Activity[]>({
    queryKey: ['admin', 'recent-activity'],
    queryFn: async () => {
      const { data } = await api.get('/admin/activity', {
        params: { limit: 20 }
      });
      return data;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const getIcon = (type: Activity['type']) => {
    switch (type) {
      case 'video_upload':
        return Upload;
      case 'user_created':
        return User;
      case 'category_created':
        return FolderPlus;
      case 'tag_created':
        return Tag;
      case 'comment_created':
        return Edit;
      default:
        return Clock;
    }
  };

  const getColor = (type: Activity['type']) => {
    switch (type) {
      case 'video_upload':
        return 'text-[var(--accent-primary)] bg-[rgba(34,211,238,0.1)]';
      case 'user_created':
        return 'text-green-500 bg-green-500/10';
      case 'category_created':
        return 'text-blue-500 bg-blue-500/10';
      case 'tag_created':
        return 'text-purple-500 bg-purple-500/10';
      case 'comment_created':
        return 'text-yellow-500 bg-yellow-500/10';
      default:
        return 'text-gray-500 bg-gray-500/10';
    }
  };

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Recent Activity</h2>
        <span className="text-xs text-[var(--text-secondary)]">
          Last 24 hours
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse flex gap-3">
              <div className="w-10 h-10 bg-[var(--bg-hover)] rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-[var(--bg-hover)] rounded w-3/4"></div>
                <div className="h-3 bg-[var(--bg-hover)] rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)] text-center py-8">
          No recent activity
        </p>
      ) : (
        <div className="space-y-3">
          {activities.map((activity) => {
            const Icon = getIcon(activity.type);
            const colorClass = getColor(activity.type);
            
            return (
              <div
                key={activity.id}
                className="flex items-start gap-3 p-3 bg-[var(--bg-primary)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm mb-1">{activity.description}</p>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <span>{activity.user}</span>
                    <span>•</span>
                    <span>{formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
