/**
 * GetUnreadCount Query Handler
 * 
 * CQRS: Retrieves unread notification count
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetUnreadCountQuery } from './get-unread-count.query';
import { INotificationRepository } from '@modules/notification/domain/repositories/notification.repository.interface';

@QueryHandler(GetUnreadCountQuery)
export class GetUnreadCountHandler
  implements IQueryHandler<GetUnreadCountQuery>
{
  constructor(
    @Inject('INotificationRepository')
    private readonly notificationRepository: INotificationRepository,
  ) {}

  async execute(query: GetUnreadCountQuery): Promise<number> {
    return await this.notificationRepository.countUnreadByUserId(query.userId);
  }
}
