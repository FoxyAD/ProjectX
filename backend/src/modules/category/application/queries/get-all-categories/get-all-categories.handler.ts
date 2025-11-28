/**
 * Get All Categories Handler
 * 
 * CQRS: Query handler for retrieving all categories
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetAllCategoriesQuery } from './get-all-categories.query';
import { ICategoryRepository, CATEGORY_REPOSITORY } from '../../../domain/repositories/category.repository.interface';

@QueryHandler(GetAllCategoriesQuery)
export class GetAllCategoriesHandler
  implements IQueryHandler<GetAllCategoriesQuery>
{
  private readonly logger = new Logger(GetAllCategoriesHandler.name);

  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(): Promise<any[]> {
    this.logger.log('Fetching all categories');
    const categories = await this.categoryRepository.findAll();
    this.logger.log(`Found ${categories.length} categories`);

    return categories.map((cat) => ({
      id: cat.id.value,
      name: cat.name,
      slug: cat.slug.value,
      description: cat.description,
      videoCount: cat.videoCount,
      isActive: cat.isActive,
      createdAt: cat.createdAt,
    }));
  }
}
