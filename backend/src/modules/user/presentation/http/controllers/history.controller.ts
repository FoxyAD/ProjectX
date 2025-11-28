/**
 * Watch History Controller
 */

import { Controller, Get, Post, Delete, Param, Query, Body, UseGuards, HttpStatus, HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { TrackVideoViewCommand } from '../../../application/commands/track-video-view/track-video-view.command';
import { GetWatchHistoryQuery } from '../../../application/queries/get-watch-history/get-watch-history.query';
import { TrackVideoViewDto } from '../dto/track-video-view.dto';

@ApiTags('history')
@Controller('users/me/history')
@UseGuards(JwtAuthGuard)
@Throttle({ default: { limit: 100, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class HistoryController {
  // Logger removed - not used

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Track video view' })
  async trackView(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: TrackVideoViewDto,
  ) {
    try {
      const userId = user.userId;
      
      const command = new TrackVideoViewCommand(userId, dto.videoId, dto.progress || 0);
      await this.commandBus.execute(command);
      
      return {
        message: 'Video view tracked',
      };
    } catch (error: any) {
      throw new HttpException(
        'Failed to track video view',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get watch history' })
  async getHistory(
    @CurrentUser() user: CurrentUserData,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    try {
      const userId = user.userId;
      const pageNum = parseInt(page, 10) || 1;
      const limitNum = Math.min(parseInt(limit, 10) || 20, 100);

      const query = new GetWatchHistoryQuery(userId, pageNum, limitNum);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        'Failed to fetch watch history',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete history entry' })
  async deleteEntry(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
  ) {
    try {
      const userId = user.userId;
      const { DeleteHistoryEntryCommand } = await import('../../../application/commands/delete-history-entry/delete-history-entry.command');
      const command = new DeleteHistoryEntryCommand(userId, id);
      await this.commandBus.execute(command);
      return { message: 'History entry deleted', id };
    } catch (error: any) {
      throw new HttpException(
        'Failed to delete history entry',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Clear all history' })
  async clearHistory(@CurrentUser() user: CurrentUserData) {
    try {
      const userId = user.userId;
      const { ClearWatchHistoryCommand } = await import('../../../application/commands/clear-watch-history/clear-watch-history.command');
      const command = new ClearWatchHistoryCommand(userId);
      await this.commandBus.execute(command);
      return { message: 'History cleared' };
    } catch (error: any) {
      throw new HttpException(
        'Failed to clear history',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
