/**
 * Search Videos Query Handler
 * 
 * CQRS Handler for video search
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { SearchVideosQuery } from './search-videos.query';
import { IVideoRepository } from '../../domain/repositories/video.repository.interface';
import { VIDEO_REPOSITORY } from '../../domain/repositories/video.repository.interface';
import type { VideoOrmEntity } from '../../infrastructure/persistence/typeorm/entities/video.orm-entity';
import type { VideoWithCreatorDto } from '../dtos/video-with-creator.dto';

/**
 * Search Videos Result
 * STRICT TYPE per CODING_STANDARDS.md - NO 'any' types
 */
export interface SearchVideosResult {
  videos: VideoWithCreatorDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@QueryHandler(SearchVideosQuery)
export class SearchVideosHandler implements IQueryHandler<SearchVideosQuery> {
  private readonly logger = new Logger(SearchVideosHandler.name);

  constructor(
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
  ) {}

  async execute(query: SearchVideosQuery): Promise<SearchVideosResult> {
    const {
      searchTerm,
      categoryId,
      tagIds,
      status,
      resolution,
      minDuration,
      maxDuration,
      uploadedAfter,
      sortBy,
      sortOrder,
      page,
      limit,
    } = query;

    try {
      // Calculate offset
      const offset = (page - 1) * limit;

      // Search videos using repository with all filters
      const { videos: ormEntities, total } = await this.videoRepository.searchWithUser({
        searchTerm,
        categoryId,
        tagIds,
        status,
        resolution,
        minDuration,
        maxDuration,
        uploadedAfter,
        sortBy,
        sortOrder,
        limit,
        offset,
      });

      this.logger.log(`Search: "${searchTerm || 'all'}" - Found ${total} videos`);

    // Map ORM entities to DTOs with STRICT TYPES (NO 'any' per CODING_STANDARDS.md)
    const videoDtos: VideoWithCreatorDto[] = ormEntities.map((ormEntity: VideoOrmEntity): VideoWithCreatorDto => ({
      id: ormEntity.id,
      title: ormEntity.title,
      description: ormEntity.description,
      status: ormEntity.status,
      duration: ormEntity.duration,
      resolution: ormEntity.resolution || undefined,
      hlsUrl: ormEntity.hlsUrl,
      thumbnailUrl: ormEntity.thumbnailUrl,
      viewsCount: ormEntity.viewsCount,
      uploadedBy: ormEntity.uploadedBy,
      creator: ormEntity.user?.displayName || ormEntity.user?.username || 'Unknown', // Use displayName or username
      createdAt: ormEntity.createdAt,
      categories: [], // Will be populated by repository if needed
      tags: [], // Will be populated by repository if needed
    }));

      return {
        videos: videoDtos,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      this.logger.error(`Search failed: "${searchTerm || 'all'}"`, error);
      throw error;
    }
  }
}
