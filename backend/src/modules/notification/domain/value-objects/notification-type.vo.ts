/**
 * NotificationType Value Object
 * 
 * DDD: Type of notification (business rule)
 * - Valid types: video_upload, comment, like, reply, follow
 * - Immutable
 */

import { ValueObject } from '@shared/domain/value-object';

export type NotificationTypeValue = 'video_upload' | 'comment' | 'like' | 'reply' | 'follow';

export class NotificationType extends ValueObject<{ value: NotificationTypeValue }> {
  private static readonly VALID_TYPES: NotificationTypeValue[] = [
    'video_upload',
    'comment',
    'like',
    'reply',
    'follow',
  ];

  private constructor(value: NotificationTypeValue) {
    super({ value });
  }

  static create(value: string): NotificationType {
    const lowerValue = value.toLowerCase() as NotificationTypeValue;

    if (!this.VALID_TYPES.includes(lowerValue)) {
      throw new Error(
        `Invalid notification type: ${value}. Must be one of: ${this.VALID_TYPES.join(', ')}`
      );
    }

    return new NotificationType(lowerValue);
  }

  getValue(): NotificationTypeValue {
    return this.props.value;
  }

  isVideoUpload(): boolean {
    return this.props.value === 'video_upload';
  }

  isComment(): boolean {
    return this.props.value === 'comment';
  }

  isLike(): boolean {
    return this.props.value === 'like';
  }

  isReply(): boolean {
    return this.props.value === 'reply';
  }

  isFollow(): boolean {
    return this.props.value === 'follow';
  }
}
