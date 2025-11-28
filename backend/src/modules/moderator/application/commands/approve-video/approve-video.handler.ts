/**
 * Approve Video Handler
 * 
 * Application: CQRS Command Handler for approving videos
 * Changes video status to 'ready' and logs moderation action
 * 
 * Security: MODERATOR role required (SECURITY_PLAN.md)
 * Architecture: Follows CQRS pattern (CODING_STANDARDS.md)
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApproveVideoCommand } from './approve-video.command';
import { VideoOrmEntity } from '../../../../video/infrastructure/persistence/typeorm/entities/video.orm-entity';

@CommandHandler(ApproveVideoCommand)
export class ApproveVideoHandler implements ICommandHandler<ApproveVideoCommand> {
  private readonly logger = new Logger(ApproveVideoHandler.name);

  constructor(
    @InjectRepository(VideoOrmEntity)
    private readonly videoRepository: Repository<VideoOrmEntity>,
  ) {}

  async execute(command: ApproveVideoCommand) {
    const { videoId, moderatorId } = command;

    try {
      this.logger.log(`Moderator ${moderatorId} approving video ${videoId}`);

      // Find video using TypeORM Repository (SECURITY_PLAN.md compliant)
      const video = await this.videoRepository.findOne({ where: { id: videoId } });

      if (!video) {
        throw new NotFoundException('Video not found');
      }

      // Update video status using TypeORM (prevents SQL injection)
      video.status = 'ready';
      await this.videoRepository.save(video);

      this.logger.log(`Video ${videoId} approved successfully by moderator ${moderatorId}`);

      return { success: true, message: 'Video approved successfully' };
    } catch (error: any) {
      this.logger.error(`Failed to approve video ${videoId}`, error);
      throw error;
    }
  }
}
