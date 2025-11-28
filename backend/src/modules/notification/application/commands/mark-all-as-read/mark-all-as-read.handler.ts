/**
 * MarkAllAsRead Command Handler
 * 
 * CQRS: Handles marking all notifications as read
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { MarkAllAsReadCommand } from './mark-all-as-read.command';
import { INotificationRepository } from '@modules/notification/domain/repositories/notification.repository.interface';

@CommandHandler(MarkAllAsReadCommand)
export class MarkAllAsReadHandler
  implements ICommandHandler<MarkAllAsReadCommand>
{
  constructor(
    @Inject('INotificationRepository')
    private readonly notificationRepository: INotificationRepository,
  ) {}

  async execute(command: MarkAllAsReadCommand): Promise<void> {
    await this.notificationRepository.markAllAsReadByUserId(command.userId);
  }
}
