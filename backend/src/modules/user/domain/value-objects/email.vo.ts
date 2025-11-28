/**
 * Email Value Object
 * 
 * DDD: Email with validation
 * - Validates email format
 * - Immutable
 * - Lowercase normalization
 * 
 * Reference: INDEX.md - Value Objects example
 */

import { ValueObject } from '@shared/domain/value-object';

interface EmailProps {
  value: string;
}

export class Email extends ValueObject<EmailProps> {
  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  private constructor(props: EmailProps) {
    super(props);
  }

  public static create(email: string): Email {
    const normalized = email.trim().toLowerCase();

    if (!this.EMAIL_REGEX.test(normalized)) {
      throw new Error(`Invalid email format: ${email}`);
    }

    if (normalized.length > 255) {
      throw new Error('Email is too long (max 255 characters)');
    }

    return new Email({ value: normalized });
  }

  get value(): string {
    return this.props.value;
  }

  public toString(): string {
    return this.value;
  }
}
