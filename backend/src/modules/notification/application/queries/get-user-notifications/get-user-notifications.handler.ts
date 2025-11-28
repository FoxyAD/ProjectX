/**
 * GetUserNotifications Query Handler
 * 
 * CQRS: Retrieves user notifications
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetUserNotificationsQuery } from './get-user-notifications.query';
import { INotificationRepository } from '@modules/notification/domain/repositories/notification.repository.interface';
import { Notification } from '@modules/notification/domain/entities/notification.entity';

@QueryHandler(GetUserNotificationsQuery)
export class GetUserNotificationsHandler
  implements IQueryHandler<GetUserNotificationsQuery>
{
  constructor(
    @Inject('INotificationRepository')
    private readonly notificationRepository: INotificationRepository,
  ) {}

  async execute(query: GetUserNotificationsQuery): Promise<Notification[]> {
    return await this.notificationRepository.findByUserId(query.userId, {
      limit: query.limit,
      offset: query.offset,
    });
  }
}
