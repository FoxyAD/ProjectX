/**
 * Attach Categories Handler
 * 
 * CQRS: Handles attaching categories to videos
 * Business logic per CODING_STANDARDS.md
 * 
 * Accepts category SLUGS (e.g., 'amateur', 'milf') and converts them to IDs
 * Updates video count in categories via UpdateVideoCategoryCountCommand
 */

import { CommandHandler, ICommandHandler, CommandBus } from '@nestjs/cqrs';
import { Logger, Inject } from '@nestjs/common';
import { AttachCategoriesCommand } from './attach-categories.command';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VideoCategoryOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/video-category.orm-entity';
import { ICategoryRepository, CATEGORY_REPOSITORY } from '../../../../category/domain/repositories/category.repository.interface';
import { CategorySlug } from '../../../../category/domain/value-objects/category-slug.vo';
import { UpdateVideoCategoryCountCommand } from '../../../../category/application/commands/update-video-count/update-video-count.command';

@CommandHandler(AttachCategoriesCommand)
export class AttachCategoriesHandler implements ICommandHandler<AttachCategoriesCommand, void> {
  private readonly logger = new Logger(AttachCategoriesHandler.name);

  constructor(
    @InjectRepository(VideoCategoryOrmEntity)
    private readonly videoCategoriesRepository: Repository<VideoCategoryOrmEntity>,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
    private readonly commandBus: CommandBus,
  ) {}

  async execute(command: AttachCategoriesCommand): Promise<void> {
    // categoryIds can be either UUIDs or slugs - we handle both
    if (!command.categoryIds || command.categoryIds.length === 0) {
      this.logger.debug(`No categories to attach for video ${command.videoId}`);
      return;
    }

    this.logger.log(`Processing ${command.categoryIds.length} categories for video ${command.videoId}`);

    try {
      // Convert slugs to category IDs
      const categoryIds: string[] = [];
      
      for (const slugOrId of command.categoryIds) {
        // Check if it's already a UUID (36 chars with dashes)
        if (slugOrId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
          categoryIds.push(slugOrId);
        } else {
          // It's a slug, look up the category ID
          try {
            const categorySlug = CategorySlug.fromString(slugOrId);
            const category = await this.categoryRepository.findBySlug(categorySlug);
            if (category && category.isActive) {
              categoryIds.push(category.id.value);
              this.logger.debug(`Resolved slug "${slugOrId}" to ID ${category.id.value}`);
            } else {
              this.logger.warn(`Category slug "${slugOrId}" not found or inactive`);
            }
          } catch (error) {
            this.logger.warn(`Failed to resolve category slug "${slugOrId}": ${(error as Error).message}`);
          }
        }
      }

      if (categoryIds.length === 0) {
        this.logger.warn(`No valid category IDs found for video ${command.videoId}`);
        return;
      }

      // Insert into video_categories junction table
      const entities = categoryIds.map(categoryId => ({
        videoId: command.videoId,
        categoryId,
      }));

      await this.videoCategoriesRepository
        .createQueryBuilder()
        .insert()
        .into('video_categories')
        .values(entities)
        .orIgnore() // Ignore if already exists (idempotent)
        .execute();

      this.logger.log(`✅ Attached ${categoryIds.length} categories to video ${command.videoId}`);

      // Update video count for each category (fire-and-forget, non-blocking)
      for (const categoryId of categoryIds) {
        this.commandBus.execute(new UpdateVideoCategoryCountCommand(categoryId, 1))
          .catch(err => this.logger.warn(`Failed to update video count for category ${categoryId}:`, err));
      }
    } catch (error) {
      this.logger.error(`Failed to attach categories to video ${command.videoId}:`, error);
      throw error;
    }
  }
}
