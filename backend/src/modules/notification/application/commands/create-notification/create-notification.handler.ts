/**
 * CreateNotification Command Handler
 * 
 * CQRS: Handles notification creation
 * - Creates domain entity
 * - Persists via repository
 * - SECURITY: Input validation via DTO at presentation layer
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateNotificationCommand } from './create-notification.command';
import { INotificationRepository } from '@modules/notification/domain/repositories/notification.repository.interface';
import { Notification } from '@modules/notification/domain/entities/notification.entity';
import { NotificationType } from '@modules/notification/domain/value-objects/notification-type.vo';

@CommandHandler(CreateNotificationCommand)
export class CreateNotificationHandler
  implements ICommandHandler<CreateNotificationCommand>
{
  constructor(
    @Inject('INotificationRepository')
    private readonly notificationRepository: INotificationRepository,
  ) {}

  async execute(command: CreateNotificationCommand): Promise<void> {
    // Create domain entity with business logic
    const notificationType = NotificationType.create(command.type);

    const notification = Notification.create({
      userId: command.userId,
      type: notificationType,
      title: command.title,
      message: command.message,
      link: command.link,
    });

    // Persist
    await this.notificationRepository.save(notification);
  }
}
