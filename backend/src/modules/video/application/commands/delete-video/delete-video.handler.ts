/**
 * Delete Video Handler
 * 
 * CQRS: Handles video deletion
 * Business logic belongs in Handler per CODING_STANDARDS.md
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException } from '@nestjs/common';
import { DeleteVideoCommand } from './delete-video.command';
import {
  IVideoRepository,
  VIDEO_REPOSITORY,
} from '../../../domain/repositories/video.repository.interface';
import { VideoId } from '../../../domain/value-objects/video-id.vo';
import { StorageService } from '../../../../storage/application/services/storage.service';

@CommandHandler(DeleteVideoCommand)
export class DeleteVideoHandler implements ICommandHandler<DeleteVideoCommand, void> {
  private readonly logger = new Logger(DeleteVideoHandler.name);

  constructor(
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
    private readonly storageService: StorageService,
  ) {}

  async execute(command: DeleteVideoCommand): Promise<void> {
    this.logger.log(`Deleting video: ${command.videoId}`);

    const videoId = VideoId.fromString(command.videoId);
    
    // Check if video exists before deletion
    const video = await this.videoRepository.findById(videoId);
    if (!video) {
      throw new NotFoundException(`Video with ID ${command.videoId} not found`);
    }

    // CRITICAL: Delete transcoded files from storage (MinIO/S3)
    try {
      const transcodedPath = `transcoded/${command.videoId}/`;
      this.logger.log(`🗑️ Deleting transcoded: ${transcodedPath}`);
      
      await this.storageService.deleteFolder(transcodedPath);
      this.logger.log(`✅ Deleted transcoded: ${transcodedPath}`);
      
      // NOTE: originals/ cleanup handled by GrabberModule (to avoid circular dependency)
      // See CODING_STANDARDS.md - modules should be independent
      
    } catch (storageError) {
      this.logger.error(`Failed to delete storage files for ${command.videoId}:`, storageError);
      this.logger.warn(`Video will be deleted from DB, but files may remain on storage`);
    }

    // Delete from database
    await this.videoRepository.delete(videoId);

    this.logger.log(`✅ Video ${command.videoId} deleted (transcoded files + DB entry)`);
  }
}
