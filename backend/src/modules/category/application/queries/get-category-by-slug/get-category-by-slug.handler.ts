/**
 * Get Category By Slug Handler
 * 
 * CQRS: Query handler for retrieving category by slug
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException, Logger } from '@nestjs/common';
import { GetCategoryBySlugQuery } from './get-category-by-slug.query';
import { ICategoryRepository, CATEGORY_REPOSITORY } from '../../../domain/repositories/category.repository.interface';
import { CategorySlug } from '../../../domain/value-objects/category-slug.vo';

@QueryHandler(GetCategoryBySlugQuery)
export class GetCategoryBySlugHandler
  implements IQueryHandler<GetCategoryBySlugQuery>
{
  private readonly logger = new Logger(GetCategoryBySlugHandler.name);

  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(query: GetCategoryBySlugQuery): Promise<any> {
    this.logger.log(`Fetching category by slug: ${query.slug}`);
    const categorySlug = CategorySlug.fromString(query.slug);
    const category = await this.categoryRepository.findBySlug(categorySlug);

    if (!category) {
      this.logger.warn(`Category not found: ${query.slug}`);
      throw new NotFoundException('Category not found');
    }
    this.logger.log(`Category found: ${category.id.value}`);

    return {
      id: category.id.value,
      name: category.name,
      slug: category.slug.value,
      description: category.description,
      videoCount: category.videoCount,
      isActive: category.isActive,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}
