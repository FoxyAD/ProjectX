/**
 * Password Value Object
 * 
 * DDD: Password with hashing and validation
 * - Validates strength
 * - Hashes password (bcrypt)
 * - Never exposes plain text
 * 
 * Reference: INDEX.md - Value Objects, ADR-009 Security
 */

import { ValueObject } from '@shared/domain/value-object';
import * as bcrypt from 'bcrypt';

interface PasswordProps {
  hashedValue: string;
}

export class Password extends ValueObject<PasswordProps> {
  private static readonly MIN_LENGTH = 8;
  private static readonly SALT_ROUNDS = 10;

  private constructor(props: PasswordProps) {
    super(props);
  }

  /**
   * Create password from plain text (for registration)
   */
  public static async create(plainPassword: string): Promise<Password> {
    this.validatePassword(plainPassword);
    const hashedValue = await bcrypt.hash(plainPassword, this.SALT_ROUNDS);
    return new Password({ hashedValue });
  }

  /**
   * Restore password from hash (from database)
   */
  public static fromHash(hashedValue: string): Password {
    return new Password({ hashedValue });
  }

  /**
   * Compare plain password with hash
   */
  public async compare(plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, this.props.hashedValue);
  }

  get hashedValue(): string {
    return this.props.hashedValue;
  }

  private static validatePassword(password: string): void {
    if (!password || password.length < this.MIN_LENGTH) {
      throw new Error(`Password must be at least ${this.MIN_LENGTH} characters long`);
    }

    // Check for at least one letter and one number
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (!hasLetter || !hasNumber) {
      throw new Error('Password must contain at least one letter and one number');
    }
  }
}
