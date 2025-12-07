/**
 * User Entity (Aggregate Root)
 * 
 * DDD: Core business entity for User bounded context
 * - Aggregate Root (entry point to User aggregate)
 * - Encapsulates business logic
 * - Emits domain events
 * - No infrastructure dependencies
 * 
 * Reference: INDEX.md - Section 1, DDD Implementation Guide
 */

import { AggregateRoot } from '@shared/domain/aggregate-root';
import { UserId } from '../value-objects/user-id.vo';
import { Email } from '../value-objects/email.vo';
import { Password } from '../value-objects/password.vo';
import { UserRole } from '../value-objects/user-role.vo';
import { UserRegisteredEvent } from '../events/user-registered.event';

export type UserStatus = 'ACTIVE' | 'BANNED' | 'SUSPENDED';

interface UserProps {
  email: Email;
  password: Password;
  role: UserRole;
  status: UserStatus;
  banReason?: string;
  bannedAt?: Date;
  bannedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class User extends AggregateRoot<UserId> {
  private _email: Email;
  private _password: Password;
  private _role: UserRole;
  private _status: UserStatus;
  private _banReason?: string;
  private _bannedAt?: Date;
  private _bannedBy?: string;
  private _createdAt: Date;
  private _updatedAt: Date;

  private constructor(id: UserId, props: UserProps) {
    super(id);
    this._email = props.email;
    this._password = props.password;
    this._role = props.role;
    this._status = props.status;
    this._banReason = props.banReason;
    this._bannedAt = props.bannedAt;
    this._bannedBy = props.bannedBy;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  /**
   * Factory method: Create new user (for registration)
   * Emits UserRegisteredEvent
   */
  public static async create(
    email: string,
    plainPassword: string,
    role: UserRole = UserRole.user(),
  ): Promise<User> {
    const userId = UserId.generate();
    const emailVO = Email.create(email);
    const passwordVO = await Password.create(plainPassword);
    const now = new Date();

    const user = new User(userId, {
      email: emailVO,
      password: passwordVO,
      role: role,
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
    });

    // Emit domain event
    user.addDomainEvent(
      new UserRegisteredEvent(
        userId.value,
        emailVO.value,
        role.value,
        now,
      ),
    );

    return user;
  }

  /**
   * Factory method: Restore user from database
   * Does NOT emit events (already exists)
   */
  public static restore(
    id: string,
    email: string,
    passwordHash: string,
    role: string,
    status: UserStatus = 'ACTIVE',
    createdAt: Date,
    updatedAt: Date,
    banReason?: string,
    bannedAt?: Date,
    bannedBy?: string,
  ): User {
    const userId = UserId.fromString(id);
    const emailVO = Email.create(email);
    const passwordVO = Password.fromHash(passwordHash);
    const roleVO = UserRole.fromString(role);

    return new User(userId, {
      email: emailVO,
      password: passwordVO,
      role: roleVO,
      status,
      banReason,
      bannedAt,
      bannedBy,
      createdAt,
      updatedAt,
    });
  }

  /**
   * Business logic: Verify password
   */
  public async verifyPassword(plainPassword: string): Promise<boolean> {
    return this._password.compare(plainPassword);
  }

  /**
   * Business logic: Change password
   */
  public async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const isValid = await this.verifyPassword(currentPassword);
    if (!isValid) {
      throw new Error('Current password is incorrect');
    }

    this._password = await Password.create(newPassword);
    this._updatedAt = new Date();
  }

  /**
   * Business logic: Update role (admin only)
   */
  public updateRole(newRole: UserRole): void {
    this._role = newRole;
    this._updatedAt = new Date();
  }

  /**
   * Business logic: Ban user
   */
  public ban(reason: string, bannedBy: string): void {
    if (this._status === 'BANNED') {
      throw new Error('User is already banned');
    }
    this._status = 'BANNED';
    this._banReason = reason;
    this._bannedAt = new Date();
    this._bannedBy = bannedBy;
    this._updatedAt = new Date();
  }

  /**
   * Business logic: Unban user
   */
  public unban(): void {
    if (this._status !== 'BANNED') {
      throw new Error('User is not banned');
    }
    this._status = 'ACTIVE';
    this._banReason = undefined;
    this._bannedAt = undefined;
    this._bannedBy = undefined;
    this._updatedAt = new Date();
  }

  /**
   * Check if user is banned
   */
  public isBanned(): boolean {
    return this._status === 'BANNED';
  }

  // Getters (no setters - encapsulation)
  get email(): Email {
    return this._email;
  }

  get password(): Password {
    return this._password;
  }

  get role(): UserRole {
    return this._role;
  }

  get status(): UserStatus {
    return this._status;
  }

  get banReason(): string | undefined {
    return this._banReason;
  }

  get bannedAt(): Date | undefined {
    return this._bannedAt;
  }

  get bannedBy(): string | undefined {
    return this._bannedBy;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }
}
