/**
 * Check Duplicate Handler
 * 
 * Generates hash for video and checks if duplicate exists
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CheckDuplicateQuery } from './check-duplicate.query';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../domain/repositories/video.repository.interface';
import { VideoHashService } from '../../../infrastructure/hash/video-hash.service';

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  hash: string;
  existingVideoId?: string;
  similarityScore?: number;
}

@QueryHandler(CheckDuplicateQuery)
export class CheckDuplicateHandler implements IQueryHandler<CheckDuplicateQuery> {
  private readonly logger = new Logger(CheckDuplicateHandler.name);

  constructor(
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
    private readonly videoHashService: VideoHashService,
  ) {}

  async execute(query: CheckDuplicateQuery): Promise<DuplicateCheckResult> {
    const { videoPath } = query;

    try {
      this.logger.log(`Checking for duplicates: ${videoPath}`);

      // Generate hash for the video
      const { hash } = await this.videoHashService.generateHash(videoPath);

      // Check if video with this hash already exists
      const existingVideo = await this.videoRepository.findByHash(hash);

      if (existingVideo) {
        this.logger.warn(`Duplicate found! Video ID: ${existingVideo.id.value}`);
        
        return {
          isDuplicate: true,
          hash,
          existingVideoId: existingVideo.id.value,
          similarityScore: 100, // Exact match
        };
      }

      this.logger.log(`No duplicates found for hash: ${hash.substring(0, 16)}...`);

      return {
        isDuplicate: false,
        hash,
      };
    } catch (error) {
      this.logger.error(`Duplicate check failed for ${videoPath}:`, error);
      throw error;
    }
  }
}
