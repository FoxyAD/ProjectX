/**
 * User Report ORM Entity
 * 
 * Infrastructure: Anemic data model for user reports table
 * Maps directly to database table, separated from domain entity
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 * Security: MODERATOR role required (SECURITY_PLAN.md)
 */

import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('user_reports')
export class UserReportOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('uuid', { name: 'reporter_id' })
  reporterId: string;

  @Column('uuid', { name: 'reported_user_id', nullable: true })
  reportedUserId: string | null;

  @Column('uuid', { name: 'reported_video_id', nullable: true })
  reportedVideoId: string | null;

  @Column('uuid', { name: 'reported_comment_id', nullable: true })
  reportedCommentId: string | null;

  @Column({
    type: 'enum',
    enum: ['spam', 'inappropriate', 'copyright', 'other'],
  })
  reason: string;

  @Column('text')
  description: string;

  @Column({
    type: 'enum',
    enum: ['pending', 'resolved', 'dismissed'],
    default: 'pending',
  })
  status: string;

  @Column('uuid', { name: 'resolved_by', nullable: true })
  resolvedBy: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
