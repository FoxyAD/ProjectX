/**
 * Notification Controller
 * 
 * Presentation: REST API endpoints for notifications
 * SECURITY: JWT auth required, rate limiting, user ownership verification
 * CODING_STANDARDS.md: Controllers delegate to CQRS handlers
 */

import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { GetUserNotificationsQuery } from '@modules/notification/application/queries/get-user-notifications/get-user-notifications.query';
import { GetUnreadCountQuery } from '@modules/notification/application/queries/get-unread-count/get-unread-count.query';
import { MarkAsReadCommand } from '@modules/notification/application/commands/mark-as-read/mark-as-read.command';
import { MarkAllAsReadCommand } from '@modules/notification/application/commands/mark-all-as-read/mark-all-as-read.command';
import { NotificationDto, UnreadCountDto } from '../dto/notification.dto';
import { Notification } from '@modules/notification/domain/entities/notification.entity';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
@UseGuards(JwtAuthGuard) // SECURITY: All endpoints require authentication
@Throttle({ default: { limit: 100, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class NotificationController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get user notifications' })
  @ApiResponse({ status: 200, type: [NotificationDto] })
  async getNotifications(
    @CurrentUser() user: CurrentUserData,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
  ): Promise<NotificationDto[]> {
    const notifications: Notification[] = await this.queryBus.execute(
      new GetUserNotificationsQuery(user.userId, limit, offset),
    );

    // Map domain entities to DTOs
    return notifications.map((n) => ({
      id: n.id.getValue(),
      type: n.type.getValue(),
      title: n.title,
      message: n.message,
      link: n.link,
      isRead: n.isRead,
      createdAt: n.createdAt,
    }));
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notifications count' })
  @ApiResponse({ status: 200, type: UnreadCountDto })
  async getUnreadCount(
    @CurrentUser() user: CurrentUserData,
  ): Promise<UnreadCountDto> {
    const count: number = await this.queryBus.execute(
      new GetUnreadCountQuery(user.userId),
    );

    return { count };
  }

  @Post(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  async markAsRead(
    @CurrentUser() user: CurrentUserData,
    @Param('id') notificationId: string,
  ): Promise<void> {
    await this.commandBus.execute(
      new MarkAsReadCommand(notificationId, user.userId),
    );
  }

  @Post('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  @ApiResponse({ status: 200, description: 'All notifications marked as read' })
  async markAllAsRead(@CurrentUser() user: CurrentUserData): Promise<void> {
    await this.commandBus.execute(new MarkAllAsReadCommand(user.userId));
  }
}
