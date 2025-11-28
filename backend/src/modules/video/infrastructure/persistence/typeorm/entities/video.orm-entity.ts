/**
 * Video ORM Entity
 * 
 * Infrastructure: TypeORM entity for database persistence
 * - Anemic data model (no business logic)
 * - Maps to 'videos' table
 * - Separated from domain entity
 * 
 * Reference: INDEX.md Section 3 - Infrastructure Implementation
 */

import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  ManyToOne,
  JoinColumn,
  JoinTable,
} from 'typeorm';
import { UserOrmEntity } from '../../../../../user/infrastructure/persistence/typeorm/entities/user.orm-entity';

@Entity('videos')
export class VideoOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: ['processing', 'ready', 'failed'],
    default: 'processing',
  })
  status: string;

  @Column({ type: 'int', nullable: true })
  duration: number | null; // Duration in seconds

  @Column({ type: 'varchar', length: 10, nullable: true })
  resolution: string | null; // Video resolution: 360p, 480p, 720p, 1080p, 4K

  @Column({ type: 'varchar', length: 500, nullable: true })
  hlsUrl: string | null; // HLS manifest URL

  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnailUrl: string | null;

  @Column({
    type: 'enum',
    enum: ['SAFE', 'QUESTIONABLE', 'EXPLICIT', 'UNRATED'],
    default: 'UNRATED',
  })
  contentRating: string;

  @Column({ type: 'float', nullable: true })
  nsfwScore: number | null; // 0 (safe) to 1 (explicit)

  @Column({ type: 'timestamp', nullable: true })
  nsfwDetectedAt: Date | null;

  @Column({ type: 'int', default: 0 })
  viewsCount: number;

  @Column({ name: 'video_hash', type: 'varchar', length: 64, nullable: true })
  videoHash: string | null; // Perceptual hash for duplicate detection

  @Column({ name: 'intro_start', type: 'float', nullable: true })
  introStart: number | null; // Intro start time in seconds

  @Column({ name: 'intro_end', type: 'float', nullable: true })
  introEnd: number | null; // Intro end time (skip to here)

  @Column({ name: 'outro_start', type: 'float', nullable: true })
  outroStart: number | null; // Outro/credits start time

  @Column({ name: 'intro_outro_detected_at', type: 'timestamp', nullable: true })
  introOutroDetectedAt: Date | null; // When detection was performed

  @Column({ type: 'uuid' })
  uploadedBy: string; // User ID (foreign key reference)

  @ManyToOne(() => UserOrmEntity, { nullable: false })
  @JoinColumn({ name: 'uploadedBy' })
  user?: UserOrmEntity; // Relation to User entity

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToMany(() => require('../../../../../category/infrastructure/persistence/typeorm/entities/category.orm-entity').CategoryOrmEntity)
  @JoinTable({
    name: 'video_categories',
    joinColumn: { name: 'videoId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'categoryId', referencedColumnName: 'id' },
  })
  categories: typeof import('../../../../../category/infrastructure/persistence/typeorm/entities/category.orm-entity').CategoryOrmEntity[];

  @ManyToMany(() => require('../../../../../category/infrastructure/persistence/typeorm/entities/tag.orm-entity').TagOrmEntity)
  @JoinTable({
    name: 'video_tags',
    joinColumn: { name: 'videoId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tagId', referencedColumnName: 'id' },
  })
  tags: typeof import('../../../../../category/infrastructure/persistence/typeorm/entities/tag.orm-entity').TagOrmEntity[];
}
