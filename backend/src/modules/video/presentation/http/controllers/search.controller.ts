/**
 * Search Controller
 * 
 * REST API endpoint for video search
 * Per SECURITY_PLAN.md:
 * - Rate limiting to prevent DOS (line 70)
 */

import { Controller, Get, Query, HttpException, HttpStatus } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { SearchVideosQuery } from '../../../application/queries/search-videos.query';

@ApiTags('search')
@Controller('search')
@Throttle({ default: { limit: 100, ttl: 60000 } }) // SECURITY_PLAN.md line 70: 100 req/min
export class SearchController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @ApiOperation({ summary: 'Search videos with filters' })
  @ApiQuery({ name: 'q', required: false, description: 'Search term' })
  @ApiQuery({ name: 'category', required: false, description: 'Category ID' })
  @ApiQuery({ name: 'tags', required: false, description: 'Comma-separated tag IDs' })
  @ApiQuery({ name: 'status', required: false, enum: ['processing', 'ready', 'failed'] })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 20)' })
  async search(
    @Query('q') searchTerm?: string,
    @Query('category') categoryId?: string,
    @Query('tags') tags?: string,
    @Query('status') status?: 'processing' | 'ready' | 'failed',
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    try {
      // Parse tag IDs
      const tagIds = tags ? tags.split(',').filter(Boolean) : undefined;

      // Parse pagination
      const pageNum = parseInt(page, 10) || 1;
      const limitNum = Math.min(parseInt(limit, 10) || 20, 100); // Max 100

      const query = new SearchVideosQuery(
        searchTerm,
        categoryId,
        tagIds,
        status,
        undefined, // resolution
        undefined, // minDuration
        undefined, // maxDuration
        undefined, // uploadedAfter
        undefined, // sortBy
        undefined, // sortOrder
        pageNum,
        limitNum,
      );

      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        'Failed to search videos',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Get search suggestions (autocomplete)' })
  @ApiQuery({ name: 'q', required: true, description: 'Partial search term' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Max suggestions (default: 10)' })
  async getSuggestions(
    @Query('q') query: string,
    @Query('limit') limit: string = '10',
  ) {
    try {
      if (!query || query.length < 2) {
        return { suggestions: [] };
      }

      const limitNum = Math.min(parseInt(limit, 10) || 10, 20); // Max 20

      // Use existing search query but limit to titles only
      const searchQuery = new SearchVideosQuery(
        query,
        undefined, // category
        undefined, // tags
        'ready',   // only ready videos
        undefined, // resolution
        undefined, // minDuration
        undefined, // maxDuration
        undefined, // uploadedAfter
        'views',   // sortBy - most popular first
        'DESC',    // sortOrder
        1,         // page
        limitNum,  // limit
      );

      const result = await this.queryBus.execute(searchQuery);
      
      // Extract unique titles/suggestions
      const suggestions = result.videos.map((v: any) => ({
        title: v.title,
        id: v.id,
        thumbnail: v.thumbnailUrl,
        views: v.viewsCount,
      }));

      return { suggestions };
    } catch (error: any) {
      throw new HttpException(
        'Failed to get suggestions',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
