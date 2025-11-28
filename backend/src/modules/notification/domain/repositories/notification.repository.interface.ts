/**
 * Notification Repository Interface
 * 
 * DDD: Repository pattern for Notification aggregate
 * - Domain layer interface
 * - Infrastructure implements this
 * - No database details here
 */

import { Notification } from '../entities/notification.entity';
import { NotificationId } from '../value-objects/notification-id.vo';

export interface INotificationRepository {
  /**
   * Save notification (create or update)
   */
  save(notification: Notification): Promise<void>;

  /**
   * Find notification by ID
   */
  findById(id: NotificationId): Promise<Notification | null>;

  /**
   * Find all notifications for a user
   */
  findByUserId(
    userId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<Notification[]>;

  /**
   * Find unread notifications for a user
   */
  findUnreadByUserId(userId: string): Promise<Notification[]>;

  /**
   * Count unread notifications for a user
   */
  countUnreadByUserId(userId: string): Promise<number>;

  /**
   * Mark all notifications as read for a user
   */
  markAllAsReadByUserId(userId: string): Promise<void>;

  /**
   * Delete notification
   */
  delete(id: NotificationId): Promise<void>;

  /**
   * Delete old notifications (cleanup)
   */
  deleteOlderThan(date: Date): Promise<number>;
}
