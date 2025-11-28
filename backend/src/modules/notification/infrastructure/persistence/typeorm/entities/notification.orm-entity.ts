/**
 * Notification ORM Entity
 * 
 * Infrastructure: TypeORM mapping for Notification aggregate
 * - Maps domain entity to database table
 * - camelCase columns (SECURITY_PLAN.md compliance)
 */

import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('notifications')
@Index(['userId', 'createdAt']) // Index for user queries sorted by date
@Index(['userId', 'isRead']) // Index for unread count queries
export class NotificationOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @Column({ type: 'uuid', name: 'user_id' })
  @Index() // For faster user lookups
  userId!: string;

  @Column({ type: 'varchar', length: 50 })
  type!: string; // 'video_upload', 'comment', 'like', 'reply', 'follow'

  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'text' })
  message!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  link?: string | null;

  @Column({ type: 'boolean', default: false, name: 'is_read' })
  isRead!: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt!: Date;
}
