/**
 * Increment Views Handler
 * 
 * CQRS Handler for incrementing video view count
 * Reference: CODING_STANDARDS.md - Business logic in handlers
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { IncrementViewsCommand } from './increment-views.command';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../domain/repositories/video.repository.interface';
import { VideoId } from '../../../domain/value-objects/video-id.vo';

@CommandHandler(IncrementViewsCommand)
export class IncrementViewsHandler implements ICommandHandler<IncrementViewsCommand> {
  private readonly logger = new Logger(IncrementViewsHandler.name);

  constructor(
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
  ) {}

  async execute(command: IncrementViewsCommand): Promise<void> {
    const { videoId } = command;

    try {
      await this.videoRepository.incrementViews(VideoId.fromString(videoId));
      this.logger.log(`Incremented views for video ${videoId}`);
    } catch (error) {
      this.logger.warn(`Failed to increment views for video ${videoId}`, error);
      // Don't throw - view tracking is not critical
    }
  }
}
