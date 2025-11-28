/**
 * Get Creator Videos Handler
 * 
 * CQRS Handler for GetCreatorVideosQuery
 * Per CODING_STANDARDS.md - Handlers in application layer
 * Per SECURITY_PLAN.md - Logging all admin actions
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetCreatorVideosQuery } from './get-creator-videos.query';
import { VideoOrmEntity } from '../../../../video/infrastructure/persistence/typeorm/entities/video.orm-entity';

interface CreatorVideoDto {
  id: string;
  title: string;
  thumbnail: string | null;
  views: number;
  duration: number;
  status: string;
  createdAt: Date;
}

interface GetCreatorVideosResult {
  videos: CreatorVideoDto[];
  total: number;
}

@QueryHandler(GetCreatorVideosQuery)
export class GetCreatorVideosHandler implements IQueryHandler<GetCreatorVideosQuery, GetCreatorVideosResult> {
  private readonly logger = new Logger(GetCreatorVideosHandler.name);

  constructor(
    @InjectRepository(VideoOrmEntity)
    private readonly videoRepository: Repository<VideoOrmEntity>,
  ) {}

  async execute(query: GetCreatorVideosQuery): Promise<GetCreatorVideosResult> {
    const { creatorId } = query;

    // SECURITY_PLAN.md: Logging - Admin actions
    this.logger.log(`[ADMIN QUERY] Fetching videos for creator: ${creatorId}`);

    try {
      const videos = await this.videoRepository.find({
        where: { uploadedBy: creatorId },
        order: { createdAt: 'DESC' },
      });

      const result: GetCreatorVideosResult = {
        videos: videos.map((v) => ({
          id: v.id,
          title: v.title,
          thumbnail: v.thumbnailUrl,
          views: v.viewsCount || 0,
          duration: v.duration || 0,
          status: v.status?.toUpperCase() || 'READY',
          createdAt: v.createdAt,
        })),
        total: videos.length,
      };

      this.logger.log(`[ADMIN QUERY] Found ${result.total} videos for creator: ${creatorId}`);

      return result;
    } catch (error) {
      this.logger.error(`[ADMIN QUERY] Failed to fetch videos for creator ${creatorId}:`, error);
      throw error;
    }
  }
}
