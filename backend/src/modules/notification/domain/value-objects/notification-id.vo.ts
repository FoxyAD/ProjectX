/**
 * NotificationId Value Object
 * 
 * DDD: Unique identifier for Notification entity
 * - Encapsulates UUID validation
 * - Immutable
 */

import { ValueObject } from '@shared/domain/value-object';
import { v4 as uuidv4 } from 'uuid';

export class NotificationId extends ValueObject<{ value: string }> {
  private constructor(value: string) {
    super({ value });
  }

  static create(value?: string): NotificationId {
    return new NotificationId(value || uuidv4());
  }

  static from(value: string): NotificationId {
    if (!value || !this.isValidUUID(value)) {
      throw new Error('Invalid notification ID format');
    }
    return new NotificationId(value);
  }

  private static isValidUUID(value: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(value);
  }

  getValue(): string {
    return this.props.value;
  }
}
