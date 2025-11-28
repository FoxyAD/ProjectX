/**
 * Update Category Handler
 * 
 * CQRS: Handles category updates
 * Business logic belongs in Handler per CODING_STANDARDS.md
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException, Logger } from '@nestjs/common';
import { UpdateCategoryCommand } from './update-category.command';
import { ICategoryRepository, CATEGORY_REPOSITORY } from '../../../domain/repositories/category.repository.interface';
import { CategoryId } from '../../../domain/value-objects/category-id.vo';

@CommandHandler(UpdateCategoryCommand)
export class UpdateCategoryHandler
  implements ICommandHandler<UpdateCategoryCommand, any>
{
  private readonly logger = new Logger(UpdateCategoryHandler.name);

  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(command: UpdateCategoryCommand): Promise<any> {
    this.logger.log(`Updating category: ${command.id}`);

    try {
      const categoryId = CategoryId.fromString(command.id);
      const category = await this.categoryRepository.findById(categoryId);

      if (!category) {
        throw new NotFoundException('Category not found');
      }

      // Update only if name is provided, otherwise keep existing
      // Business logic: conditional updates per domain rules
      if (command.name) {
        category.update(command.name, command.description);
      }

      // Update isActive if provided
      if (command.isActive !== undefined) {
        command.isActive ? category.activate() : category.deactivate();
      }

      await this.categoryRepository.save(category);

      this.logger.log(`✅ Category updated: ${category.id.value}`);

      return {
        id: category.id.value,
        name: category.name,
        slug: category.slug.value,
        description: category.description,
      };
    } catch (error: any) {
      this.logger.error(`Failed to update category: ${error.message}`);
      throw error;
    }
  }
}
