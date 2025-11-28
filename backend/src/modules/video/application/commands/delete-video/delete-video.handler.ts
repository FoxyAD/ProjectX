/**
 * Delete Video Handler
 * 
 * CQRS: Handles video deletion
 * Business logic belongs in Handler per CODING_STANDARDS.md
 * 
 * Per SECURITY_PLAN.md:
 * - Logging all admin actions
 * - Cascade delete of related entities (comments, favorites, etc.)
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeleteVideoCommand } from './delete-video.command';
import {
  IVideoRepository,
  VIDEO_REPOSITORY,
} from '../../../domain/repositories/video.repository.interface';
import { VideoId } from '../../../domain/value-objects/video-id.vo';
import { StorageService } from '../../../../storage/application/services/storage.service';
import { CommentEntity } from '../../../../comment/infrastructure/persistence/typeorm/comment.orm-entity';
import { FavoriteOrmEntity } from '../../../../user/infrastructure/persistence/typeorm/entities/favorite.orm-entity';

@CommandHandler(DeleteVideoCommand)
export class DeleteVideoHandler implements ICommandHandler<DeleteVideoCommand, void> {
  private readonly logger = new Logger(DeleteVideoHandler.name);

  constructor(
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
    private readonly storageService: StorageService,
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
    @InjectRepository(FavoriteOrmEntity)
    private readonly favoriteRepository: Repository<FavoriteOrmEntity>,
  ) {}

  async execute(command: DeleteVideoCommand): Promise<void> {
    this.logger.log(`Deleting video: ${command.videoId}`);

    const videoId = VideoId.fromString(command.videoId);
    
    // Check if video exists before deletion
    const video = await this.videoRepository.findById(videoId);
    if (!video) {
      throw new NotFoundException(`Video with ID ${command.videoId} not found`);
    }

    // STEP 1: Delete related entities (FK constraints)
    // Per CODING_STANDARDS.md - Handle cascade deletes in handler
    try {
      const deletedComments = await this.commentRepository.delete({ videoId: command.videoId });
      this.logger.log(`🗑️ Deleted ${deletedComments.affected || 0} comments for video ${command.videoId}`);
      
      const deletedFavorites = await this.favoriteRepository.delete({ videoId: command.videoId });
      this.logger.log(`🗑️ Deleted ${deletedFavorites.affected || 0} favorites for video ${command.videoId}`);
    } catch (relatedError) {
      this.logger.error(`Failed to delete related entities for ${command.videoId}:`, relatedError);
      throw relatedError; // Don't continue if we can't clean up relations
    }

    // STEP 2: Delete transcoded files from storage (MinIO/S3)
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

    // STEP 3: Delete video from database
    await this.videoRepository.delete(videoId);

    this.logger.log(`✅ Video ${command.videoId} deleted completely (relations + storage + DB)`);
  }
}
