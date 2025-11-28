/**
 * Get Videos For Review Handler
 * CQRS Query Handler for moderator video review
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetVideosForReviewQuery } from './get-videos-for-review.query';
import { VideoOrmEntity } from '../../../../video/infrastructure/persistence/typeorm/entities/video.orm-entity';

@QueryHandler(GetVideosForReviewQuery)
export class GetVideosForReviewHandler implements IQueryHandler<GetVideosForReviewQuery> {
  constructor(
    @InjectRepository(VideoOrmEntity)
    private readonly videoRepository: Repository<VideoOrmEntity>,
  ) {}

  async execute(query: GetVideosForReviewQuery): Promise<any> {
    const { status, limit, offset } = query;

    // Build query with filters
    const queryBuilder = this.videoRepository
      .createQueryBuilder('video')
      .leftJoinAndSelect('video.user', 'user')
      .orderBy('video.createdAt', 'DESC')
      .take(limit)
      .skip(offset);

    // Filter by status - only show videos that need review
    if (status === 'pending') {
      queryBuilder.where('video.status = :videoStatus', { videoStatus: 'ready' });
    }

    const [videos, total] = await queryBuilder.getManyAndCount();

    return {
      items: videos.map(video => ({
        id: video.id,
        title: video.title,
        description: video.description,
        thumbnailUrl: video.thumbnailUrl,
        duration: video.duration,
        status: video.status,
        uploadedBy: video.uploadedBy,
        uploaderEmail: video.user?.email || 'unknown@example.com',
        uploaderUsername: video.user?.email?.split('@')[0] || 'Unknown',
        createdAt: video.createdAt,
      })),
      total,
      limit,
      offset,
    };
  }
}
