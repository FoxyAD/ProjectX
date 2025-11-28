/**
 * Create Category Handler
 * 
 * CQRS: Handles category creation with validation
 * Business logic belongs in Handler per CODING_STANDARDS.md
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, ConflictException, Logger } from '@nestjs/common';
import { CreateCategoryCommand } from './create-category.command';
import { ICategoryRepository, CATEGORY_REPOSITORY } from '../../../domain/repositories/category.repository.interface';
import { Category } from '../../../domain/entities/category.entity';
import { CategorySlug } from '../../../domain/value-objects/category-slug.vo';

@CommandHandler(CreateCategoryCommand)
export class CreateCategoryHandler
  implements ICommandHandler<CreateCategoryCommand, any>
{
  private readonly logger = new Logger(CreateCategoryHandler.name);

  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(command: CreateCategoryCommand): Promise<any> {
    this.logger.log(`Creating category: ${command.name}`);

    try {
      // Check if slug already exists
      // Business logic: validation per SECURITY_PLAN.md
      const slug = CategorySlug.create(command.name);
      const exists = await this.categoryRepository.exists(slug);

      if (exists) {
        throw new ConflictException('Category with this name already exists');
      }

      const category = Category.create(command.name, command.description);
      await this.categoryRepository.save(category);

      this.logger.log(`✅ Category created: ${category.id.value}`);

      return {
        id: category.id.value,
        name: category.name,
        slug: category.slug.value,
        description: category.description,
      };
    } catch (error: any) {
      this.logger.error(`Failed to create category: ${error.message}`);
      throw error;
    }
  }
}
