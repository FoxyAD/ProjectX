/**
 * Attach Categories Handler
 * 
 * CQRS: Handles attaching categories to videos
 * Business logic per CODING_STANDARDS.md
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { AttachCategoriesCommand } from './attach-categories.command';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VideoCategoryOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/video-category.orm-entity';

@CommandHandler(AttachCategoriesCommand)
export class AttachCategoriesHandler implements ICommandHandler<AttachCategoriesCommand, void> {
  private readonly logger = new Logger(AttachCategoriesHandler.name);

  constructor(
    @InjectRepository(VideoCategoryOrmEntity)
    private readonly videoCategoriesRepository: Repository<VideoCategoryOrmEntity>,
  ) {}

  async execute(command: AttachCategoriesCommand): Promise<void> {
    if (!command.categoryIds || command.categoryIds.length === 0) {
      this.logger.debug(`No categories to attach for video ${command.videoId}`);
      return;
    }

    this.logger.log(`Attaching ${command.categoryIds.length} categories to video ${command.videoId}`);

    try {
      // Insert into video_categories junction table
      const entities = command.categoryIds.map(categoryId => ({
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

      this.logger.log(`✅ Attached ${command.categoryIds.length} categories to video ${command.videoId}`);
    } catch (error) {
      this.logger.error(`Failed to attach categories to video ${command.videoId}:`, error);
      throw error;
    }
  }
}
