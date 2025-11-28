/**
 * Like Video Handler
 * REFACTORED: Uses repository pattern instead of raw SQL
 * Follows Clean Architecture and CQRS patterns
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LikeVideoCommand } from './like-video.command';
import { VideoLikeOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/video-like.orm-entity';

@CommandHandler(LikeVideoCommand)
export class LikeVideoHandler implements ICommandHandler<LikeVideoCommand> {
  private readonly logger = new Logger(LikeVideoHandler.name);

  constructor(
    @InjectRepository(VideoLikeOrmEntity)
    private readonly likeRepository: Repository<VideoLikeOrmEntity>,
  ) {}

  async execute(command: LikeVideoCommand): Promise<void> {
    const { userId, videoId } = command;

    try {
      // Check if like/dislike already exists
      const existingLike = await this.likeRepository.findOne({
        where: { userId, videoId },
      });

      if (existingLike) {
        // Update to like
        existingLike.isLike = true;
        existingLike.updatedAt = new Date();
        await this.likeRepository.save(existingLike);
        this.logger.log(`User ${userId} updated like for video ${videoId}`);
      } else {
        // Create new like
        const newLike = this.likeRepository.create({
          id: undefined, // Let DB generate UUID
          userId,
          videoId,
          isLike: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        await this.likeRepository.save(newLike);
        this.logger.log(`User ${userId} liked video ${videoId}`);
      }
    } catch (error) {
      this.logger.error(
        `Failed to like video ${videoId} for user ${userId}`,
        error,
      );
      throw error;
    }
  }
}
