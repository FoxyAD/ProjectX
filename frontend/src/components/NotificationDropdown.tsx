'use client';

/**
 * NotificationDropdown Component
 * 
 * CODING_STANDARDS.md compliant:
 * - Function component (PascalCase)
 * - TanStack Query for API calls
 * - Proper state management
 * - Loading/Error states handled
 * - Responsive design
 * 
 * SECURITY: JWT required, user-specific data only
 */

// 1. Imports (grouped)
import { useState, useRef, useEffect } from 'react';
import { Bell, Check, X } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '@/lib/store';

// 2. Types
interface Notification {
  id: string;
  type: 'video_upload' | 'comment' | 'like' | 'reply' | 'follow';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationDropdownProps {
  className?: string;
}

// 3. Component
export function NotificationDropdown({ className = '' }: NotificationDropdownProps) {
  // 3a. Hooks
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();

  // 3b. Queries (CODING_STANDARDS.md: TanStack Query pattern)
  const { data: unreadCount = 0 } = useQuery<number>({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const { data } = await api.get<{ count: number }>('/notifications/unread-count');
      return data.count;
    },
    enabled: isAuthenticated, // Only fetch when authenticated
    refetchInterval: isAuthenticated ? 60000 : false, // Refresh every 60s when authenticated
    retry: 1,
  });

  const {
    data: notifications = [],
    isLoading,
    error,
  } = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data } = await api.get<Notification[]>('/notifications', {
        params: { limit: 10, offset: 0 },
      });
      return data;
    },
    enabled: isOpen && isAuthenticated, // Only fetch when dropdown is open and authenticated
    retry: 1,
  });

  // 3c. Mutations
  const markAsRead = useMutation({
    mutationFn: async (notificationId: string) => {
      return await api.post(`/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: async () => {
      return await api.post('/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
    },
  });

  // 3d. Handlers
  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleMarkAsRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    markAsRead.mutate(id);
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead.mutate();
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead.mutate(notification.id);
    }
    if (notification.link) {
      window.location.href = notification.link;
    }
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // 3e. Render helpers
  const getTypeIcon = (type: Notification['type']) => {
    switch (type) {
      case 'video_upload':
        return '🎥';
      case 'comment':
        return '💬';
      case 'like':
        return '👍';
      case 'reply':
        return '↩️';
      case 'follow':
        return '👤';
      default:
        return '🔔';
    }
  };

  // 3f. JSX
  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={handleToggle}
        className="relative w-10 h-10 flex items-center justify-center hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 w-2 h-2 bg-[var(--accent-primary)] rounded-full" />
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-96 bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-xl shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--bg-hover)] flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-xs text-[var(--accent-primary)] hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* Content */}
          <div className="max-h-96 overflow-y-auto">
            {/* Loading State (CODING_STANDARDS.md: must handle) */}
            {isLoading && (
              <div className="p-8 text-center text-[var(--text-secondary)]">
                <div className="animate-spin w-6 h-6 border-2 border-[var(--accent-primary)] border-t-transparent rounded-full mx-auto" />
                <p className="mt-2 text-sm">Loading notifications...</p>
              </div>
            )}

            {/* Error State (CODING_STANDARDS.md: must handle) */}
            {error && (
              <div className="p-8 text-center text-[var(--text-secondary)]">
                <p className="text-sm">Failed to load notifications</p>
              </div>
            )}

            {/* Empty State (CODING_STANDARDS.md: must handle) */}
            {!isLoading && !error && notifications.length === 0 && (
              <div className="p-8 text-center text-[var(--text-secondary)]">
                <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No notifications yet</p>
              </div>
            )}

            {/* Notification List */}
            {!isLoading && !error && notifications.length > 0 && (
              <div>
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`px-4 py-3 border-b border-[var(--bg-hover)] hover:bg-[var(--bg-hover)] cursor-pointer transition-colors ${
                      !notification.isRead ? 'bg-[var(--bg-secondary)]' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl flex-shrink-0">
                        {getTypeIcon(notification.type)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium line-clamp-1">
                            {notification.title}
                          </p>
                          {!notification.isRead && (
                            <button
                              onClick={(e) => handleMarkAsRead(notification.id, e)}
                              className="flex-shrink-0 p-1 hover:bg-[var(--bg-primary)] rounded transition-colors"
                              aria-label="Mark as read"
                            >
                              <Check className="w-4 h-4 text-[var(--accent-primary)]" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] mt-1">
                          {formatDistanceToNow(new Date(notification.createdAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-3 border-t border-[var(--bg-hover)] text-center">
              <a
                href="/notifications"
                className="text-sm text-[var(--accent-primary)] hover:underline"
              >
                View all notifications
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
