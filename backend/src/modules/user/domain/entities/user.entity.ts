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

interface UserProps {
  email: Email;
  password: Password;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export class User extends AggregateRoot<UserId> {
  private _email: Email;
  private _password: Password;
  private _role: UserRole;
  private _createdAt: Date;
  private _updatedAt: Date;

  private constructor(id: UserId, props: UserProps) {
    super(id);
    this._email = props.email;
    this._password = props.password;
    this._role = props.role;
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
    createdAt: Date,
    updatedAt: Date,
  ): User {
    const userId = UserId.fromString(id);
    const emailVO = Email.create(email);
    const passwordVO = Password.fromHash(passwordHash);
    const roleVO = UserRole.fromString(role);

    return new User(userId, {
      email: emailVO,
      password: passwordVO,
      role: roleVO,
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

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }
}
