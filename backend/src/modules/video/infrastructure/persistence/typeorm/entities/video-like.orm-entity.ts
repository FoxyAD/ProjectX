/**
 * Video Like ORM Entity
 * Represents a user's like/dislike on a video
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('video_likes')
@Index(['userId', 'videoId'], { unique: true })
export class VideoLikeOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_id' })
  @Index()
  userId: string;

  @Column({ type: 'uuid', name: 'video_id' })
  @Index()
  videoId: string;

  @Column({ type: 'boolean', name: 'is_like' })
  @Index()
  isLike: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
