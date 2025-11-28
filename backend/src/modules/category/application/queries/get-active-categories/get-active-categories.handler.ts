/**
 * Get Active Categories Handler
 * 
 * CQRS: Query handler for retrieving active categories
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetActiveCategoriesQuery } from './get-active-categories.query';
import { ICategoryRepository, CATEGORY_REPOSITORY } from '../../../domain/repositories/category.repository.interface';

@QueryHandler(GetActiveCategoriesQuery)
export class GetActiveCategoriesHandler
  implements IQueryHandler<GetActiveCategoriesQuery>
{
  private readonly logger = new Logger(GetActiveCategoriesHandler.name);

  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(): Promise<any[]> {
    this.logger.log('Fetching active categories');
    const categories = await this.categoryRepository.findActive();
    this.logger.log(`Found ${categories.length} active categories`);

    return categories.map((cat) => ({
      id: cat.id.value,
      name: cat.name,
      slug: cat.slug.value,
      videoCount: cat.videoCount,
    }));
  }
}
