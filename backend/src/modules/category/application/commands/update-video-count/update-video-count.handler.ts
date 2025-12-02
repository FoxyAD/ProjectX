/**
 * Update Video Count Handler
 * 
 * CQRS: Handles updating video count for categories
 * Per CODING_STANDARDS.md: Business logic in Handler
 * Per SECURITY_PLAN.md: SQL injection prevention via TypeORM
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, Inject } from '@nestjs/common';
import { UpdateVideoCategoryCountCommand } from './update-video-count.command';
import { ICategoryRepository, CATEGORY_REPOSITORY } from '../../../domain/repositories/category.repository.interface';
import { CategoryId } from '../../../domain/value-objects/category-id.vo';

@CommandHandler(UpdateVideoCategoryCountCommand)
export class UpdateVideoCategoryCountHandler implements ICommandHandler<UpdateVideoCategoryCountCommand, void> {
  private readonly logger = new Logger(UpdateVideoCategoryCountHandler.name);

  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(command: UpdateVideoCategoryCountCommand): Promise<void> {
    const { categoryId, increment } = command;

    try {
      const category = await this.categoryRepository.findById(CategoryId.fromString(categoryId));
      
      if (!category) {
        this.logger.warn(`Category not found: ${categoryId}`);
        return;
      }

      // Update video count using domain method
      if (increment > 0) {
        category.incrementVideoCount(increment);
      } else if (increment < 0) {
        category.decrementVideoCount(Math.abs(increment));
      }

      await this.categoryRepository.save(category);
      
      this.logger.debug(`Updated video count for category ${categoryId}: ${increment > 0 ? '+' : ''}${increment}`);
    } catch (error) {
      this.logger.error(`Failed to update video count for category ${categoryId}:`, error);
      // Don't throw - this is a non-critical operation
    }
  }
}
