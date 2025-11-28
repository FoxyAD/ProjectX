/**
 * User Repository Interface (Port)
 * 
 * DDD: Repository pattern - domain defines interface, infrastructure implements
 * - Domain layer dependency inversion
 * - Infrastructure depends on domain (not vice versa)
 * - Allows swapping database without changing domain
 * 
 * Reference: ADR-013 - Repository Pattern
 */

import { User } from '../entities/user.entity';
import { UserId } from '../value-objects/user-id.vo';
import { Email } from '../value-objects/email.vo';

// Injection token for DI container
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface IUserRepository {
  /**
   * Save user (create or update)
   * Publishes domain events after successful save
   */
  save(user: User): Promise<void>;

  /**
   * Find user by ID
   */
  findById(id: UserId): Promise<User | null>;

  /**
   * Find user by email
   */
  findByEmail(email: Email): Promise<User | null>;

  /**
   * Check if user exists by email
   */
  existsByEmail(email: Email): Promise<boolean>;

  /**
   * Delete user (soft delete recommended)
   */
  delete(id: UserId): Promise<void>;
}
