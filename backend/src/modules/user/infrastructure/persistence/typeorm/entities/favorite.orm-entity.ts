/**
 * Favorite ORM Entity
 */

import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('favorites')
export class FavoriteOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'uuid', name: 'video_id' })
  videoId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
