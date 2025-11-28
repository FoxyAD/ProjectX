/**
 * TranscodeJob ORM Entity
 * 
 * Infrastructure: TypeORM schema for transcode_jobs table
 * - Anemic data model (no business logic)
 * - Maps to database
 * 
 * Reference: ADR-013 - Repository Pattern
 */

import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('transcode_jobs')
export class TranscodeJobOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('uuid')
  videoId!: string;

  @Column('text')
  sourceVideoPath!: string;

  @Column({
    type: 'enum',
    enum: ['pending', 'transcoding', 'completed', 'failed'],
    default: 'pending',
  })
  status!: string;

  @Column('simple-array')
  qualities!: string[];

  @Column('simple-array', { default: '' })
  completedQualities!: string[];

  @Column('text', { nullable: true })
  hlsMasterPlaylistUrl?: string;

  @Column('text', { nullable: true })
  thumbnailUrl?: string;

  @Column('text')
  outputDirectory!: string;

  @Column('text', { nullable: true })
  errorMessage?: string;

  @Column('int', { default: 0 })
  attempts!: number;

  @Column('int', { default: 3 })
  maxAttempts!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column('timestamp', { nullable: true })
  completedAt?: Date;
}
