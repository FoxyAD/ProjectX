/**
 * Get Favorites Handler
 * REFACTORED: Uses repository method instead of raw SQL
 * Follows Clean Architecture and CQRS patterns
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetFavoritesQuery } from './get-favorites.query';
import { IFavoriteRepository, FAVORITE_REPOSITORY } from '../../../domain/repositories/favorite.repository.interface';

@QueryHandler(GetFavoritesQuery)
export class GetFavoritesHandler implements IQueryHandler<GetFavoritesQuery> {
  private readonly logger = new Logger(GetFavoritesHandler.name);

  constructor(
    @Inject(FAVORITE_REPOSITORY)
    private readonly favoriteRepository: IFavoriteRepository,
  ) {}

  async execute(query: GetFavoritesQuery) {
    const { userId, page, limit } = query;
    const skip = (page - 1) * limit;

    try {
      // Use repository method - SQL stays in infrastructure layer!
      const { items } = await this.favoriteRepository.findByUserWithVideos(
        userId,
        limit,
        skip,
      );

      this.logger.log(`Retrieved ${items.length} favorites for user ${userId}`);
      this.logger.debug(`First item video data: ${JSON.stringify(items[0]?.video || 'NO VIDEO')}`);

      // Map to API response format
      // Filter out favorites where video doesn't exist (deleted videos)
      const validItems = items.filter(favorite => favorite.video && favorite.video.id);
      this.logger.debug(`After filter: ${validItems.length} valid items out of ${items.length}`);
      
      return {
        items: validItems.map((favorite) => {
          const video = favorite.video!; // Non-null assertion after filter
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
            createdAt: video.createdAt || favorite.createdAt,
          };
        }),
        total: validItems.length,
        page,
        limit,
        totalPages: Math.ceil(validItems.length / limit),
      };
      
      this.logger.log(`Returning ${validItems.length} favorites after filtering`);
    } catch (error) {
      this.logger.error(`Failed to get favorites for user ${userId}`, error);
      throw error;
    }
  }
}
