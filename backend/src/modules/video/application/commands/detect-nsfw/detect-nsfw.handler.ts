/**
 * Detect NSFW Handler
 * 
 * Executes NSFW detection on video thumbnail
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException } from '@nestjs/common';
import { DetectNSFWCommand } from './detect-nsfw.command';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../domain/repositories/video.repository.interface';
import { NsfwDetectionService } from '../../../domain/services/nsfw-detection.service';
import { VideoId } from '../../../domain/value-objects/video-id.vo';

@CommandHandler(DetectNSFWCommand)
export class DetectNSFWHandler implements ICommandHandler<DetectNSFWCommand> {
  private readonly logger = new Logger(DetectNSFWHandler.name);

  constructor(
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
    private readonly nsfwDetectionService: NsfwDetectionService,
  ) {}

  async execute(command: DetectNSFWCommand): Promise<void> {
    const { videoId } = command;

    this.logger.log(`Starting NSFW detection for video: ${videoId}`);

    try {
      // Get video from repository
      const video = await this.videoRepository.findById(VideoId.fromString(videoId));
      if (!video) {
        throw new NotFoundException(`Video not found: ${videoId}`);
      }

      // Check if video has thumbnail
      if (!video.thumbnailUrl) {
        this.logger.warn(`Video ${videoId} has no thumbnail, skipping NSFW detection`);
        return;
      }

      // Extract local file path from thumbnail URL
      // Assuming thumbnailUrl format: /storage/thumbnails/xxx.jpg or https://cdn.com/thumbnails/xxx.jpg
      const thumbnailPath = this.extractLocalPath(video.thumbnailUrl);

      if (!thumbnailPath) {
        this.logger.warn(`Could not extract local path from thumbnail URL: ${video.thumbnailUrl}`);
        return;
      }

      // Run NSFW detection
      const result = await this.nsfwDetectionService.analyzeImage(thumbnailPath);

      this.logger.log(`NSFW detection completed for video ${videoId}:`, {
        rating: result.rating,
        score: result.score.toFixed(3),
      });

      // Update video with NSFW data (direct repository update for now)
      // TODO: Create proper domain method for this
      await this.videoRepository.updateNSFWData(
        VideoId.fromString(videoId),
        result.rating,
        result.score,
        new Date(),
      );

      this.logger.log(`✅ Video ${videoId} updated with NSFW rating: ${result.rating}`);
    } catch (error) {
      this.logger.error(`NSFW detection failed for video ${videoId}:`, error);
      throw error;
    }
  }

  /**
   * Extract local file path from thumbnail URL
   */
  private extractLocalPath(thumbnailUrl: string): string | null {
    // If it's a relative path, assume it's in the storage directory
    if (thumbnailUrl.startsWith('/storage/')) {
      return `./storage${thumbnailUrl.substring(8)}`;
    }

    // If it's a full URL, we need to download it first (TODO: implement)
    if (thumbnailUrl.startsWith('http://') || thumbnailUrl.startsWith('https://')) {
      // For now, skip remote URLs
      return null;
    }

    // Otherwise, assume it's a local path
    return thumbnailUrl;
  }
}
