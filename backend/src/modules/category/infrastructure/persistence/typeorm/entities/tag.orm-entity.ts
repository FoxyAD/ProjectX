/**
 * Tag ORM Entity (TypeORM)
 */

import { Entity, PrimaryColumn, Column, CreateDateColumn, ManyToMany } from 'typeorm';
import { VideoOrmEntity } from '../../../../../video/infrastructure/persistence/typeorm/entities/video.orm-entity';

@Entity('tags')
export class TagOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  slug: string;

  @Column({ type: 'int', default: 0, name: 'video_count' })
  videoCount: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToMany(() => VideoOrmEntity, video => video.tags)
  videos: VideoOrmEntity[];
}
