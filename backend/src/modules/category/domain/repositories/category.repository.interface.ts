/**
 * Category Repository Interface (Port)
 * 
 * Domain layer defines what it needs, infrastructure implements
 */

import { Category } from '../entities/category.entity';
import { CategoryId } from '../value-objects/category-id.vo';
import { CategorySlug } from '../value-objects/category-slug.vo';

export const CATEGORY_REPOSITORY = Symbol('CATEGORY_REPOSITORY');

export interface ICategoryRepository {
  save(category: Category): Promise<void>;
  findById(id: CategoryId): Promise<Category | null>;
  findBySlug(slug: CategorySlug): Promise<Category | null>;
  findAll(): Promise<Category[]>;
  findActive(): Promise<Category[]>;
  delete(id: CategoryId): Promise<void>;
  exists(slug: CategorySlug): Promise<boolean>;
}
