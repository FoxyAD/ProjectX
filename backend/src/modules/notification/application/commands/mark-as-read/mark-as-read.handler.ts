/**
 * MarkAsRead Command Handler
 * 
 * CQRS: Handles marking notification as read
 * - SECURITY: Verifies user owns the notification
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { MarkAsReadCommand } from './mark-as-read.command';
import { INotificationRepository } from '@modules/notification/domain/repositories/notification.repository.interface';
import { NotificationId } from '@modules/notification/domain/value-objects/notification-id.vo';

@CommandHandler(MarkAsReadCommand)
export class MarkAsReadHandler implements ICommandHandler<MarkAsReadCommand> {
  constructor(
    @Inject('INotificationRepository')
    private readonly notificationRepository: INotificationRepository,
  ) {}

  async execute(command: MarkAsReadCommand): Promise<void> {
    const notificationId = NotificationId.from(command.notificationId);
    
    const notification = await this.notificationRepository.findById(notificationId);

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    // SECURITY: Verify user owns this notification
    if (notification.userId !== command.userId) {
      throw new ForbiddenException('You cannot mark this notification as read');
    }

    // Business logic
    notification.markAsRead();

    // Persist
    await this.notificationRepository.save(notification);
  }
}
