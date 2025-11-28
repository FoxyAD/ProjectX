/**
 * Comment TypeORM Schema
 */

import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { UserOrmEntity } from '../../../../user/infrastructure/persistence/typeorm/entities/user.orm-entity';
import { VideoOrmEntity } from '../../../../video/infrastructure/persistence/typeorm/entities/video.orm-entity';

@Entity('comments')
export class CommentEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column('uuid')
  videoId: string;

  @ManyToOne(() => VideoOrmEntity)
  @JoinColumn({ name: 'videoId' })
  video: VideoOrmEntity;

  @Column('uuid')
  userId: string;

  @ManyToOne(() => UserOrmEntity)
  @JoinColumn({ name: 'userId' })
  user: UserOrmEntity;

  @Column('text')
  content: string;

  @Column('uuid', { nullable: true })
  parentId?: string;

  @Column('varchar', { length: 20, default: 'pending' })
  moderationStatus: string; // pending, approved, rejected

  @Column('uuid', { nullable: true })
  moderatedBy?: string;

  @Column('timestamp', { nullable: true })
  moderatedAt?: Date;

  @Column('text', { nullable: true })
  moderationReason?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
