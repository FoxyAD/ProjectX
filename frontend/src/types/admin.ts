/**
 * Admin Types
 * 
 * Centralized admin-related TypeScript types per CODING_STANDARDS.md
 * Types for admin dashboard, moderation, and management features
 */

import type { User } from './user';
import type { Video } from './video';
import type { Comment } from './comment';

/**
 * Dashboard statistics
 */
export interface DashboardStats {
  totalUsers: number;
  totalVideos: number;
  totalViews: number;
  totalComments: number;
  activeUsers: number;
  newUsersToday: number;
  newVideosToday: number;
  storageUsed: number;
  bandwidthUsed: number;
}

/**
 * System health status
 */
export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down';
  database: {
    status: 'connected' | 'disconnected';
    latency: number;
  };
  storage: {
    status: 'available' | 'unavailable';
    usedSpace: number;
    totalSpace: number;
  };
  transcoding: {
    status: 'active' | 'inactive';
    queueSize: number;
  };
  cache: {
    status: 'active' | 'inactive';
    hitRate: number;
  };
}

/**
 * Recent activity item
 */
export interface ActivityItem {
  id: string;
  type: 'user_register' | 'video_upload' | 'comment_post' | 'video_report' | 'admin_action';
  userId?: string;
  username?: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

/**
 * Moderation queue item
 */
export interface ModerationQueueItem {
  id: string;
  type: 'video' | 'comment' | 'user';
  itemId: string;
  reason: string;
  reportedBy: string;
  reportedAt: string;
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
  priority: 'low' | 'medium' | 'high';
  item?: Video | Comment | User;
}

/**
 * Transcoding settings
 */
export interface TranscodingSettings {
  enabled: boolean;
  resolutions: string[];
  bitrates: Record<string, number>;
  codec: string;
  preset: 'ultrafast' | 'fast' | 'medium' | 'slow';
  maxConcurrent: number;
}

/**
 * Storage settings
 */
export interface StorageSettings {
  type: 'local' | 'minio' | 's3';
  maxFileSize: number;
  allowedFormats: string[];
  retentionDays: number;
  autoCleanup: boolean;
}

/**
 * NSFW detection settings
 */
export interface NSFWSettings {
  enabled: boolean;
  threshold: number;
  autoFlag: boolean;
  autoReject: boolean;
}

/**
 * Grabber/Crawler job
 */
export interface GrabberJob {
  id: string;
  url: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  createdAt: string;
  completedAt?: string;
  error?: string;
  videoId?: string;
}

/**
 * Crawler configuration
 */
export interface CrawlerConfig {
  id: string;
  name: string;
  baseUrl: string;
  enabled: boolean;
  schedule: string;
  lastRun?: string;
  nextRun?: string;
  videosGrabbed: number;
  settings: {
    maxVideos?: number;
    filters?: string[];
    categories?: string[];
  };
}

/**
 * Admin action log
 */
export interface AdminActionLog {
  id: string;
  adminId: string;
  adminUsername: string;
  action: string;
  targetType: 'user' | 'video' | 'comment' | 'system';
  targetId?: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

/**
 * User management action
 */
export type UserAction = 'ban' | 'unban' | 'verify' | 'change_role' | 'delete';

/**
 * Video management action
 */
export type VideoAction = 'approve' | 'reject' | 'delete' | 'feature' | 'unfeature';

/**
 * Comment management action
 */
export type CommentAction = 'approve' | 'delete' | 'flag';
