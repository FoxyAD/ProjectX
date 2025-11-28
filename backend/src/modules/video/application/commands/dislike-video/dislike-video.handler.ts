/**
 * Dislike Video Handler
 * REFACTORED: Uses repository pattern instead of raw SQL
 * Follows Clean Architecture and CQRS patterns
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DislikeVideoCommand } from './dislike-video.command';
import { VideoLikeOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/video-like.orm-entity';

@CommandHandler(DislikeVideoCommand)
export class DislikeVideoHandler implements ICommandHandler<DislikeVideoCommand> {
  private readonly logger = new Logger(DislikeVideoHandler.name);

  constructor(
    @InjectRepository(VideoLikeOrmEntity)
    private readonly likeRepository: Repository<VideoLikeOrmEntity>,
  ) {}

  async execute(command: DislikeVideoCommand): Promise<void> {
    const { userId, videoId } = command;

    try {
      // Check if like/dislike already exists
      const existingLike = await this.likeRepository.findOne({
        where: { userId, videoId },
      });

      if (existingLike) {
        // Update to dislike
        existingLike.isLike = false;
        existingLike.updatedAt = new Date();
        await this.likeRepository.save(existingLike);
        this.logger.log(`User ${userId} updated dislike for video ${videoId}`);
      } else {
        // Create new dislike
        const newDislike = this.likeRepository.create({
          id: undefined, // Let DB generate UUID
          userId,
          videoId,
          isLike: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        await this.likeRepository.save(newDislike);
        this.logger.log(`User ${userId} disliked video ${videoId}`);
      }
    } catch (error) {
      this.logger.error(
        `Failed to dislike video ${videoId} for user ${userId}`,
        error,
      );
      throw error;
    }
  }
}
