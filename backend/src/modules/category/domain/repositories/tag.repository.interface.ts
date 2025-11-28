/**
 * Tag Repository Interface (Port)
 */

import { Tag } from '../entities/tag.entity';

export interface ITagRepository {
  save(tag: Tag): Promise<void>;
  findById(id: string): Promise<Tag | null>;
  findBySlug(slug: string): Promise<Tag | null>;
  findByName(name: string): Promise<Tag | null>;
  findAll(): Promise<Tag[]>;
  findByIds(ids: string[]): Promise<Tag[]>;
  delete(id: string): Promise<void>;
  exists(slug: string): Promise<boolean>;
}
