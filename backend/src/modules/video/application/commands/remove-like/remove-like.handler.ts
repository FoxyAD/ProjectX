/**
 * Remove Like Handler
 * REFACTORED: Uses repository pattern instead of raw SQL
 * Follows Clean Architecture and CQRS patterns
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RemoveLikeCommand } from './remove-like.command';
import { VideoLikeOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/video-like.orm-entity';

@CommandHandler(RemoveLikeCommand)
export class RemoveLikeHandler implements ICommandHandler<RemoveLikeCommand> {
  private readonly logger = new Logger(RemoveLikeHandler.name);

  constructor(
    @InjectRepository(VideoLikeOrmEntity)
    private readonly likeRepository: Repository<VideoLikeOrmEntity>,
  ) {}

  async execute(command: RemoveLikeCommand): Promise<void> {
    const { userId, videoId } = command;

    try {
      // Delete like/dislike if it exists
      const result = await this.likeRepository.delete({
        userId,
        videoId,
      });

      if (result.affected && result.affected > 0) {
        this.logger.log(`User ${userId} removed like/dislike from video ${videoId}`);
      } else {
        this.logger.log(`No like/dislike found to remove for user ${userId}, video ${videoId}`);
      }
    } catch (error) {
      this.logger.error(
        `Failed to remove like from video ${videoId} for user ${userId}`,
        error,
      );
      throw error;
    }
  }
}
