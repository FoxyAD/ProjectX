/**
 * VideoCategory ORM Entity
 * 
 * Junction table between videos and categories (many-to-many)
 */

import { Entity, PrimaryColumn } from 'typeorm';

@Entity('video_categories')
export class VideoCategoryOrmEntity {
  @PrimaryColumn('uuid')
  videoId: string;

  @PrimaryColumn('uuid')
  categoryId: string;
}
