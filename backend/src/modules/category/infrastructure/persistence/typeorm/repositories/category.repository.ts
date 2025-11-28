/**
 * Category Repository Implementation (Adapter)
 * 
 * Infrastructure layer - implements domain repository interface
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICategoryRepository } from '../../../../domain/repositories/category.repository.interface';
import { Category } from '../../../../domain/entities/category.entity';
import { CategoryId } from '../../../../domain/value-objects/category-id.vo';
import { CategorySlug } from '../../../../domain/value-objects/category-slug.vo';
import { CategoryOrmEntity } from '../entities/category.orm-entity';

@Injectable()
export class CategoryRepository implements ICategoryRepository {
  constructor(
    @InjectRepository(CategoryOrmEntity)
    private readonly ormRepository: Repository<CategoryOrmEntity>,
  ) {}

  async save(category: Category): Promise<void> {
    const ormEntity = this.toORM(category);
    await this.ormRepository.save(ormEntity);
  }

  async findById(id: CategoryId): Promise<Category | null> {
    const ormEntity = await this.ormRepository.findOne({
      where: { id: id.value },
    });

    return ormEntity ? this.toDomain(ormEntity) : null;
  }

  async findBySlug(slug: CategorySlug): Promise<Category | null> {
    const ormEntity = await this.ormRepository.findOne({
      where: { slug: slug.value },
    });

    return ormEntity ? this.toDomain(ormEntity) : null;
  }

  async findAll(): Promise<Category[]> {
    const ormEntities = await this.ormRepository.find({
      order: { name: 'ASC' },
    });

    return ormEntities.map(entity => this.toDomain(entity));
  }

  async findActive(): Promise<Category[]> {
    const ormEntities = await this.ormRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });

    return ormEntities.map(entity => this.toDomain(entity));
  }

  async delete(id: CategoryId): Promise<void> {
    await this.ormRepository.delete({ id: id.value });
  }

  async exists(slug: CategorySlug): Promise<boolean> {
    const count = await this.ormRepository.count({
      where: { slug: slug.value },
    });

    return count > 0;
  }

  // Mappers
  private toDomain(orm: CategoryOrmEntity): Category {
    return Category.restore(
      orm.id,
      orm.name,
      orm.slug,
      orm.description,
      orm.videoCount,
      orm.isActive,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  private toORM(domain: Category): CategoryOrmEntity {
    const orm = new CategoryOrmEntity();
    orm.id = domain.id.value;
    orm.name = domain.name;
    orm.slug = domain.slug.value;
    orm.description = domain.description || null;
    orm.videoCount = domain.videoCount;
    orm.isActive = domain.isActive;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
