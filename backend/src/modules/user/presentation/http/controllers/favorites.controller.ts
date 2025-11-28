/**
 * Favorites Controller
 */

import { Controller, Post, Get, Delete, Param, Query, UseGuards, HttpCode, HttpStatus, HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { AddToFavoritesCommand } from '../../../application/commands/add-to-favorites/add-to-favorites.command';
import { GetFavoritesQuery } from '../../../application/queries/get-favorites/get-favorites.query';
import { RemoveFromFavoritesCommand } from '../../../application/commands/remove-from-favorites/remove-from-favorites.command';

@ApiTags('favorites')
@Controller('users/me/favorites')
@UseGuards(JwtAuthGuard)
@Throttle({ default: { limit: 100, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class FavoritesController {
  // Logger removed - not used

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post(':videoId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add video to favorites' })
  async addFavorite(
    @CurrentUser() user: CurrentUserData,
    @Param('videoId') videoId: string,
  ) {
    try {
      const userId = user.userId;
      
      const command = new AddToFavoritesCommand(userId, videoId);
      await this.commandBus.execute(command);
      
      return {
        message: 'Video added to favorites',
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to add to favorites',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user favorites' })
  async getFavorites(
    @CurrentUser() user: CurrentUserData,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    try {
      const userId = user.userId;
      const pageNum = parseInt(page, 10) || 1;
      const limitNum = Math.min(parseInt(limit, 10) || 20, 100);

      const query = new GetFavoritesQuery(userId, pageNum, limitNum);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        'Failed to fetch favorites',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':videoId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove from favorites' })
  async removeFavorite(
    @CurrentUser() user: CurrentUserData,
    @Param('videoId') videoId: string,
  ) {
    try {
      const userId = user.userId;
      
      const command = new RemoveFromFavoritesCommand(userId, videoId);
      await this.commandBus.execute(command);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to remove from favorites',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
