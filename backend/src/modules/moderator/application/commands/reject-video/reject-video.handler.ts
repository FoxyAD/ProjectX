/**
 * Reject Video Handler
 * 
 * Application: CQRS Command Handler for rejecting videos
 * Changes video status to 'failed' and logs moderation action
 * 
 * Security: MODERATOR role required (SECURITY_PLAN.md)
 * Architecture: Follows CQRS pattern (CODING_STANDARDS.md)
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RejectVideoCommand } from './reject-video.command';
import { VideoOrmEntity } from '../../../../video/infrastructure/persistence/typeorm/entities/video.orm-entity';

@CommandHandler(RejectVideoCommand)
export class RejectVideoHandler implements ICommandHandler<RejectVideoCommand> {
  private readonly logger = new Logger(RejectVideoHandler.name);

  constructor(
    @InjectRepository(VideoOrmEntity)
    private readonly videoRepository: Repository<VideoOrmEntity>,
  ) {}

  async execute(command: RejectVideoCommand) {
    const { videoId, moderatorId } = command;

    try {
      this.logger.log(`Moderator ${moderatorId} rejecting video ${videoId}`);

      // Find video using TypeORM Repository (SECURITY_PLAN.md compliant)
      const video = await this.videoRepository.findOne({ where: { id: videoId } });

      if (!video) {
        throw new NotFoundException('Video not found');
      }

      // Update video status using TypeORM (prevents SQL injection)
      video.status = 'failed';
      await this.videoRepository.save(video);

      this.logger.log(`Video ${videoId} rejected successfully by moderator ${moderatorId}`);

      return { success: true, message: 'Video rejected successfully' };
    } catch (error: any) {
      this.logger.error(`Failed to reject video ${videoId}`, error);
      throw error;
    }
  }
}
