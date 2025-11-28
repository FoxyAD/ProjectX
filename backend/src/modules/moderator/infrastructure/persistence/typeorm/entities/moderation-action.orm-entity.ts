/**
 * Moderation Action ORM Entity
 * 
 * Infrastructure: Anemic data model for moderation actions log table
 * Tracks all actions taken by moderators (approve, reject, ban, delete)
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 * Security: Audit log for compliance (SECURITY_PLAN.md)
 */

import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('moderation_actions')
export class ModerationActionOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('uuid', { name: 'moderator_id' })
  moderatorId: string;

  @Column('uuid', { name: 'target_id' })
  targetId: string; // Video, Comment, or User ID

  @Column({
    type: 'enum',
    enum: ['video', 'comment', 'user'],
  })
  targetType: string;

  @Column({
    type: 'enum',
    enum: ['approve', 'reject', 'ban', 'delete'],
  })
  action: string;

  @Column('text', { nullable: true })
  reason: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
