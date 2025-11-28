/**
 * Notification Entity (Aggregate Root)
 * 
 * DDD: Core business entity for Notification bounded context
 * - Aggregate Root
 * - Encapsulates notification business logic
 * - No infrastructure dependencies
 * 
 * SECURITY: User-specific notifications, JWT required for access
 */

import { AggregateRoot } from '@shared/domain/aggregate-root';
import { NotificationId } from '../value-objects/notification-id.vo';
import { NotificationType } from '../value-objects/notification-type.vo';

interface NotificationProps {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: Date;
}

export class Notification extends AggregateRoot<NotificationId> {
  private _userId: string;
  private _type: NotificationType;
  private _title: string;
  private _message: string;
  private _link?: string;
  private _isRead: boolean;
  private _createdAt: Date;

  private constructor(id: NotificationId, props: NotificationProps) {
    super(id);
    this._userId = props.userId;
    this._type = props.type;
    this._title = props.title;
    this._message = props.message;
    this._link = props.link;
    this._isRead = props.isRead;
    this._createdAt = props.createdAt;
  }

  /**
   * Factory: Create new notification
   */
  static create(props: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    link?: string;
  }): Notification {
    // Business rules validation
    if (!props.userId) {
      throw new Error('Notification must have a userId');
    }

    if (!props.title || props.title.trim().length === 0) {
      throw new Error('Notification title cannot be empty');
    }

    if (!props.message || props.message.trim().length === 0) {
      throw new Error('Notification message cannot be empty');
    }

    const notificationId = NotificationId.create();

    return new Notification(notificationId, {
      userId: props.userId,
      type: props.type,
      title: props.title.trim(),
      message: props.message.trim(),
      link: props.link,
      isRead: false,
      createdAt: new Date(),
    });
  }

  /**
   * Factory: Reconstitute from persistence
   */
  static reconstitute(
    id: NotificationId,
    props: NotificationProps
  ): Notification {
    return new Notification(id, props);
  }

  /**
   * Business logic: Mark notification as read
   */
  markAsRead(): void {
    if (this._isRead) {
      // Already read, no change needed
      return;
    }

    this._isRead = true;
  }

  /**
   * Business logic: Check if notification is recent (within 24 hours)
   */
  isRecent(): boolean {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return this._createdAt >= oneDayAgo;
  }

  // Getters
  get userId(): string {
    return this._userId;
  }

  get type(): NotificationType {
    return this._type;
  }

  get title(): string {
    return this._title;
  }

  get message(): string {
    return this._message;
  }

  get link(): string | undefined {
    return this._link;
  }

  get isRead(): boolean {
    return this._isRead;
  }

  get createdAt(): Date {
    return this._createdAt;
  }
}
