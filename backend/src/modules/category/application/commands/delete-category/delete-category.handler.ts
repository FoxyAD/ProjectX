/**
 * Delete Category Handler
 * 
 * CQRS: Handles category deletion
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { DeleteCategoryCommand } from './delete-category.command';
import { ICategoryRepository, CATEGORY_REPOSITORY } from '../../../domain/repositories/category.repository.interface';
import { CategoryId } from '../../../domain/value-objects/category-id.vo';

@CommandHandler(DeleteCategoryCommand)
export class DeleteCategoryHandler
  implements ICommandHandler<DeleteCategoryCommand, void>
{
  private readonly logger = new Logger(DeleteCategoryHandler.name);

  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(command: DeleteCategoryCommand): Promise<void> {
    this.logger.log(`Deleting category: ${command.id}`);

    try {
      const categoryId = CategoryId.fromString(command.id);
      await this.categoryRepository.delete(categoryId);

      this.logger.log(`✅ Category deleted: ${command.id}`);
    } catch (error: any) {
      this.logger.error(`Failed to delete category: ${error.message}`);
      throw error;
    }
  }
}
