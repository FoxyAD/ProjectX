/**
 * Notification Repository Implementation
 * 
 * Infrastructure: TypeORM implementation of INotificationRepository
 * - SECURITY: SQL injection prevention via TypeORM parameterized queries
 * - Uses mapper for domain <-> ORM conversion
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { INotificationRepository } from '@modules/notification/domain/repositories/notification.repository.interface';
import { Notification } from '@modules/notification/domain/entities/notification.entity';
import { NotificationId } from '@modules/notification/domain/value-objects/notification-id.vo';
import { NotificationOrmEntity } from '../entities/notification.orm-entity';
import { NotificationMapper } from '../mappers/notification.mapper';

@Injectable()
export class NotificationRepository implements INotificationRepository {
  constructor(
    @InjectRepository(NotificationOrmEntity)
    private readonly repository: Repository<NotificationOrmEntity>,
  ) {}

  async save(notification: Notification): Promise<void> {
    const ormEntity = NotificationMapper.toPersistence(notification);
    await this.repository.save(ormEntity);
  }

  async findById(id: NotificationId): Promise<Notification | null> {
    const ormEntity = await this.repository.findOne({
      where: { id: id.getValue() },
    });

    return ormEntity ? NotificationMapper.toDomain(ormEntity) : null;
  }

  async findByUserId(
    userId: string,
    options?: { limit?: number; offset?: number },
  ): Promise<Notification[]> {
    const ormEntities = await this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: options?.limit || 20,
      skip: options?.offset || 0,
    });

    return NotificationMapper.toDomainMany(ormEntities);
  }

  async findUnreadByUserId(userId: string): Promise<Notification[]> {
    const ormEntities = await this.repository.find({
      where: { userId, isRead: false },
      order: { createdAt: 'DESC' },
    });

    return NotificationMapper.toDomainMany(ormEntities);
  }

  async countUnreadByUserId(userId: string): Promise<number> {
    return await this.repository.count({
      where: { userId, isRead: false },
    });
  }

  async markAllAsReadByUserId(userId: string): Promise<void> {
    await this.repository.update(
      { userId, isRead: false },
      { isRead: true },
    );
  }

  async delete(id: NotificationId): Promise<void> {
    await this.repository.delete({ id: id.getValue() });
  }

  async deleteOlderThan(date: Date): Promise<number> {
    const result = await this.repository.delete({
      createdAt: LessThan(date),
    });

    return result.affected || 0;
  }
}
