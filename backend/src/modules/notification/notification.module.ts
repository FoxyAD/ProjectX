/**
 * Notification Module
 * 
 * NestJS Module: Wires together all notification components
 * - Registers CQRS handlers
 * - Provides repositories
 * - Exports controllers
 */

import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationOrmEntity } from './infrastructure/persistence/typeorm/entities/notification.orm-entity';
import { NotificationRepository } from './infrastructure/persistence/typeorm/repositories/notification.repository';
import { NotificationController } from './presentation/http/controllers/notification.controller';

// Command Handlers
import { CreateNotificationHandler } from './application/commands/create-notification/create-notification.handler';
import { MarkAsReadHandler } from './application/commands/mark-as-read/mark-as-read.handler';
import { MarkAllAsReadHandler } from './application/commands/mark-all-as-read/mark-all-as-read.handler';

// Query Handlers
import { GetUserNotificationsHandler } from './application/queries/get-user-notifications/get-user-notifications.handler';
import { GetUnreadCountHandler } from './application/queries/get-unread-count/get-unread-count.handler';

const commandHandlers = [
  CreateNotificationHandler,
  MarkAsReadHandler,
  MarkAllAsReadHandler,
];

const queryHandlers = [
  GetUserNotificationsHandler,
  GetUnreadCountHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([NotificationOrmEntity]),
  ],
  controllers: [NotificationController],
  providers: [
    // Repository
    {
      provide: 'INotificationRepository',
      useClass: NotificationRepository,
    },
    // CQRS Handlers
    ...commandHandlers,
    ...queryHandlers,
  ],
  exports: [
    'INotificationRepository', // Export for other modules to create notifications
  ],
})
export class NotificationModule {}
