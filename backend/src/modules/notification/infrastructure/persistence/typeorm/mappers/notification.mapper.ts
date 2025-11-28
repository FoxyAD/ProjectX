/**
 * Notification Mapper
 * 
 * Infrastructure: Maps between domain and ORM entities
 * - Domain -> ORM (for persistence)
 * - ORM -> Domain (for reconstitution)
 */

import { Notification } from '@modules/notification/domain/entities/notification.entity';
import { NotificationId } from '@modules/notification/domain/value-objects/notification-id.vo';
import { NotificationType } from '@modules/notification/domain/value-objects/notification-type.vo';
import { NotificationOrmEntity } from '../entities/notification.orm-entity';

export class NotificationMapper {
  /**
   * Map domain entity to ORM entity
   */
  static toPersistence(notification: Notification): NotificationOrmEntity {
    const ormEntity = new NotificationOrmEntity();
    
    ormEntity.id = notification.id.getValue();
    ormEntity.userId = notification.userId;
    ormEntity.type = notification.type.getValue();
    ormEntity.title = notification.title;
    ormEntity.message = notification.message;
    ormEntity.link = notification.link || null;
    ormEntity.isRead = notification.isRead;
    ormEntity.createdAt = notification.createdAt;

    return ormEntity;
  }

  /**
   * Map ORM entity to domain entity
   */
  static toDomain(ormEntity: NotificationOrmEntity): Notification {
    const notificationId = NotificationId.from(ormEntity.id);
    const notificationType = NotificationType.create(ormEntity.type);

    return Notification.reconstitute(notificationId, {
      userId: ormEntity.userId,
      type: notificationType,
      title: ormEntity.title,
      message: ormEntity.message,
      link: ormEntity.link || undefined,
      isRead: ormEntity.isRead,
      createdAt: ormEntity.createdAt,
    });
  }

  /**
   * Map array of ORM entities to domain entities
   */
  static toDomainMany(ormEntities: NotificationOrmEntity[]): Notification[] {
    return ormEntities.map((ormEntity) => this.toDomain(ormEntity));
  }
}
