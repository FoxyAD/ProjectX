/**
 * Get Watch History Handler
 * REFACTORED: Uses repository method instead of raw SQL
 * Follows Clean Architecture and CQRS patterns
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetWatchHistoryQuery } from './get-watch-history.query';
import { IWatchHistoryRepository, WATCH_HISTORY_REPOSITORY } from '../../../domain/repositories/watch-history.repository.interface';

@QueryHandler(GetWatchHistoryQuery)
export class GetWatchHistoryHandler implements IQueryHandler<GetWatchHistoryQuery> {
  private readonly logger = new Logger(GetWatchHistoryHandler.name);

  constructor(
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly historyRepository: IWatchHistoryRepository,
  ) {}

  async execute(query: GetWatchHistoryQuery) {
    const { userId, page, limit } = query;
    const skip = (page - 1) * limit;

    try {
      // Use repository method - SQL stays in infrastructure layer!
      const { items } = await this.historyRepository.findByUserWithVideos(
        userId,
        limit,
        skip,
      );

      this.logger.log(`Retrieved ${items.length} history items for user ${userId}`);

      // Map to API response format
      // Filter out history entries where video doesn't exist (deleted videos)
      const validItems = items.filter(history => history.video && history.video.id);
      
      return {
        items: validItems.map((history) => {
          const video = history.video!; // Non-null assertion after filter
          return {
            id: video.id,
            title: video.title || 'Untitled',
            description: video.description || '',
            thumbnailUrl: video.thumbnailUrl,
            duration: video.duration || 0,
            viewsCount: video.viewsCount || 0,
            status: video.status,
            hlsUrl: video.hlsUrl,
            creator: video.creatorDisplayName || video.creatorUsername || 'Unknown',
            createdAt: video.createdAt,
            progress: history.progress,
            watchedAt: history.watchedAt,
          };
        }),
        total: validItems.length,
        page,
        limit,
        totalPages: Math.ceil(validItems.length / limit),
      };
    } catch (error) {
      this.logger.error(`Failed to get history for user ${userId}`, error);
      throw error;
    }
  }
}
