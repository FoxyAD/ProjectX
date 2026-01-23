/**
 * Get Dashboard Stats Handler
 * 
 * Retrieves analytics data for admin dashboard
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, IsNull, MoreThanOrEqual } from 'typeorm';
import { GetDashboardStatsQuery } from './get-dashboard-stats.query';
import { VideoOrmEntity } from '../../../../video/infrastructure/persistence/typeorm/entities/video.orm-entity';
import { UserOrmEntity } from '../../../../user/infrastructure/persistence/typeorm/entities/user.orm-entity';
import { CategoryOrmEntity } from '../../../../category/infrastructure/persistence/typeorm/entities/category.orm-entity';
import { TagOrmEntity } from '../../../../category/infrastructure/persistence/typeorm/entities/tag.orm-entity';
import { CommentEntity } from '../../../../comment/infrastructure/persistence/typeorm/comment.orm-entity';

export interface DashboardStats {
  videos: {
    total: number;
    ready: number;
    processing: number;
    failed: number;
    totalViews: number;
    totalDuration: number; // in seconds
    withNSFWDetection: number;
    withIntroOutro: number;
  };
  users: {
    total: number;
    admins: number;
    regular: number;
  };
  comments: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  categories: {
    total: number;
    active: number;
  };
  tags: {
    total: number;
  };
  recentActivity: {
    videosLast24h: number;
    videosLast7d: number;
    usersLast24h: number;
    usersLast7d: number;
    commentsLast24h: number;
  };
}

@QueryHandler(GetDashboardStatsQuery)
@Injectable()
export class GetDashboardStatsHandler implements IQueryHandler<GetDashboardStatsQuery> {
  private readonly logger = new Logger(GetDashboardStatsHandler.name);

  constructor(
    @InjectRepository(VideoOrmEntity)
    private readonly videoRepository: Repository<VideoOrmEntity>,
    @InjectRepository(UserOrmEntity)
    private readonly userRepository: Repository<UserOrmEntity>,
    @InjectRepository(CategoryOrmEntity)
    private readonly categoryRepository: Repository<CategoryOrmEntity>,
    @InjectRepository(TagOrmEntity)
    private readonly tagRepository: Repository<TagOrmEntity>,
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
  ) {}

  async execute(): Promise<DashboardStats> {
    try {
      const now = new Date();
      const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      // Video statistics
      const [
        totalVideos,
        readyVideos,
        processingVideos,
        failedVideos,
        videosWithNSFW,
        videosWithIntroOutro,
        videosLast24h,
        videosLast7d,
      ] = await Promise.all([
        this.videoRepository.count(),
        this.videoRepository.count({ where: { status: 'ready' } }),
        this.videoRepository.count({ where: { status: 'processing' } }),
        this.videoRepository.count({ where: { status: 'failed' } }),
        this.videoRepository.count({ where: { nsfwDetectedAt: Not(IsNull()) } }),
        this.videoRepository.count({ where: { introOutroDetectedAt: Not(IsNull()) } }),
        this.videoRepository.count({ where: { createdAt: MoreThanOrEqual(last24h) } }),
        this.videoRepository.count({ where: { createdAt: MoreThanOrEqual(last7d) } }),
      ]);

      // Calculate total views and duration
      const videoStats = await this.videoRepository
        .createQueryBuilder('video')
        .select('SUM(video.viewsCount)', 'totalViews')
        .addSelect('SUM(video.duration)', 'totalDuration')
        .getRawOne();

      // User statistics
      const [totalUsers, adminUsers, usersLast24h, usersLast7d] = await Promise.all([
        this.userRepository.count(),
        this.userRepository.count({ where: { role: 'ADMIN' } }),
        this.userRepository.count({ where: { createdAt: MoreThanOrEqual(last24h) } }),
        this.userRepository.count({ where: { createdAt: MoreThanOrEqual(last7d) } }),
      ]);

      // Category and tag statistics
      const [totalCategories, activeCategories, totalTags] = await Promise.all([
        this.categoryRepository.count(),
        this.categoryRepository.count({ where: { isActive: true } }),
        this.tagRepository.count(),
      ]);

      // Comment statistics
      const [totalComments, pendingComments, approvedComments, rejectedComments, commentsLast24h] = await Promise.all([
        this.commentRepository.count(),
        this.commentRepository.count({ where: { moderationStatus: 'pending' } }),
        this.commentRepository.count({ where: { moderationStatus: 'approved' } }),
        this.commentRepository.count({ where: { moderationStatus: 'rejected' } }),
        this.commentRepository.count({ where: { createdAt: MoreThanOrEqual(last24h) } }),
      ]);

      return {
        videos: {
          total: totalVideos,
          ready: readyVideos,
          processing: processingVideos,
          failed: failedVideos,
          totalViews: parseInt(videoStats?.totalViews || '0'),
          totalDuration: parseInt(videoStats?.totalDuration || '0'),
          withNSFWDetection: videosWithNSFW,
          withIntroOutro: videosWithIntroOutro,
        },
        users: {
          total: totalUsers,
          admins: adminUsers,
          regular: totalUsers - adminUsers,
        },
        comments: {
          total: totalComments,
          pending: pendingComments,
          approved: approvedComments,
          rejected: rejectedComments,
        },
        categories: {
          total: totalCategories,
          active: activeCategories,
        },
        tags: {
          total: totalTags,
        },
        recentActivity: {
          videosLast24h,
          videosLast7d,
          usersLast24h,
          usersLast7d,
          commentsLast24h,
        },
      };
    } catch (error) {
      this.logger.error('Failed to get dashboard stats', error);
      throw error;
    }
  }
}
