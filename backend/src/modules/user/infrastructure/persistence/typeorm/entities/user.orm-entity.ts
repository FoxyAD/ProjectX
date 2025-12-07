/**
 * User ORM Entity
 * 
 * Infrastructure: TypeORM entity for database persistence
 * - Anemic data model (no business logic)
 * - Maps to 'users' table
 * - Separated from domain entity
 * - Profile fields: username, displayName, bio, location, website, avatar
 * 
 * Security: Passwords are hashed with bcrypt (SECURITY_PLAN.md)
 * RBAC: Roles enforced via Guards (SECURITY_PLAN.md)
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 */

import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class UserOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ length: 255 })
  password: string; // Hashed password

  @Column({
    type: 'enum',
    enum: ['USER', 'CREATOR', 'MODERATOR', 'ADMIN'],
    default: 'USER',
  })
  role: string;

  @Column({
    type: 'enum',
    enum: ['ACTIVE', 'BANNED', 'SUSPENDED'],
    default: 'ACTIVE',
  })
  status: string;

  @Column({ unique: true, length: 50, nullable: true })
  username?: string;

  @Column({ length: 100, nullable: true, name: 'display_name' })
  displayName?: string;

  @Column({ type: 'text', nullable: true })
  bio?: string;

  @Column({ length: 100, nullable: true })
  location?: string;

  @Column({ length: 200, nullable: true })
  website?: string;

  @Column({ length: 500, nullable: true })
  avatar?: string;

  @Column({ type: 'text', nullable: true, name: 'ban_reason' })
  banReason?: string;

  @Column({ nullable: true, name: 'banned_at' })
  bannedAt?: Date;

  @Column({ type: 'uuid', nullable: true, name: 'banned_by' })
  bannedBy?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
