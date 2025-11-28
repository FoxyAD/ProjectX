/**
 * Comment Like ORM Entity
 * 
 * TypeORM entity for comment_likes table
 * Stores user likes/dislikes on comments
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { CommentEntity } from './comment.orm-entity';

export enum CommentLikeType {
  LIKE = 'like',
  DISLIKE = 'dislike',
}

@Entity('comment_likes')
@Unique(['commentId', 'userId']) // One like/dislike per user per comment
export class CommentLikeEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  commentId: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({
    type: 'enum',
    enum: CommentLikeType,
  })
  type: CommentLikeType;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => CommentEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'commentId' })
  comment: CommentEntity;
}
