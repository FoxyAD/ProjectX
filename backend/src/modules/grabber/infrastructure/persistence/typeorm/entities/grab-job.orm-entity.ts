/**
 * GrabJob ORM Entity
 * 
 * Infrastructure: TypeORM schema for grab_jobs table
 * - Anemic data model (no business logic)
 * - Maps to database
 * - Used by repository to persist domain entities
 * 
 * Reference: ADR-013 - Repository Pattern, separate domain from infrastructure
 */

import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('grab_jobs')
export class GrabJobOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('text')
  sourceUrl!: string;

  @Column({
    type: 'enum',
    enum: ['pending', 'downloading', 'processing', 'completed', 'failed'],
    default: 'pending',
  })
  status!: string;

  @Column('uuid', { nullable: true })
  videoId?: string;

  @Column({
    type: 'enum',
    enum: ['pornhub', 'xhamster', 'xvideos'],
  })
  source!: string;

  @Column('text', { nullable: true })
  title?: string;

  @Column('int', { nullable: true })
  duration?: number;

  @Column('text', { nullable: true })
  downloadedPath?: string;

  @Column('text', { nullable: true })
  errorMessage?: string;

  @Column('int', { default: 0 })
  attempts!: number;

  @Column('int', { default: 3 })
  maxAttempts!: number;

  @Column('uuid')
  createdBy!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column('timestamp', { nullable: true })
  completedAt?: Date;
}
