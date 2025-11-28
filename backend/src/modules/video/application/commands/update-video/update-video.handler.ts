/**
 * Update Video Handler
 * CQRS Command Handler for updating video metadata
 * 
 * Reference: CODING_STANDARDS.md - Business logic in Handlers, not Controllers
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateVideoCommand } from './update-video.command';
import { VideoOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/video.orm-entity';

@CommandHandler(UpdateVideoCommand)
export class UpdateVideoHandler implements ICommandHandler<UpdateVideoCommand> {
  private readonly logger = new Logger(UpdateVideoHandler.name);

  constructor(
    @InjectRepository(VideoOrmEntity)
    private readonly videoRepository: Repository<VideoOrmEntity>,
  ) {}

  async execute(command: UpdateVideoCommand): Promise<void> {
    this.logger.log(`Updating video ${command.videoId} by user ${command.userId}`);

    // Find video
    const video = await this.videoRepository.findOne({
      where: { id: command.videoId },
    });

    if (!video) {
      throw new HttpException('Video not found', HttpStatus.NOT_FOUND);
    }

    // Authorization: Only owner can update
    if (video.uploadedBy !== command.userId) {
      throw new HttpException(
        'You can only update your own videos',
        HttpStatus.FORBIDDEN,
      );
    }

    // Update fields
    if (command.title !== undefined) {
      video.title = command.title;
    }
    if (command.description !== undefined) {
      video.description = command.description;
    }
    // Note: categoryId not used - videos have categories array relation
    // Note: updatedAt is handled automatically by @UpdateDateColumn decorator

    // Save changes
    await this.videoRepository.save(video);

    this.logger.log(`Video ${command.videoId} updated successfully`);
  }
}
