/**
 * User Repository Implementation (TypeORM)
 * 
 * DDD: Concrete implementation of IUserRepository
 * - Implements domain interface
 * - Uses TypeORM for data access
 * - Uses Mapper for conversions
 * - Publishes domain events after save
 * 
 * Reference: ADR-013 - Repository Pattern implementation
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventBus } from '@nestjs/cqrs';
import { IUserRepository } from '../../../../domain/repositories/user.repository.interface';
import { User } from '../../../../domain/entities/user.entity';
import { UserId } from '../../../../domain/value-objects/user-id.vo';
import { Email } from '../../../../domain/value-objects/email.vo';
import { UserOrmEntity } from '../entities/user.orm-entity';
import { UserMapper } from '../mappers/user.mapper';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly ormRepository: Repository<UserOrmEntity>,
    private readonly mapper: UserMapper,
    private readonly eventBus: EventBus,
  ) {}

  /**
   * Save user (create or update)
   * Publishes domain events after successful save
   */
  async save(user: User): Promise<void> {
    const ormEntity = this.mapper.toORM(user);
    await this.ormRepository.save(ormEntity);

    // Publish domain events
    user.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    user.clearEvents();
  }

  /**
   * Find user by ID
   */
  async findById(id: UserId): Promise<User | null> {
    const ormEntity = await this.ormRepository.findOne({
      where: { id: id.value },
    });

    return ormEntity ? this.mapper.toDomain(ormEntity) : null;
  }

  /**
   * Find user by email
   */
  async findByEmail(email: Email): Promise<User | null> {
    const ormEntity = await this.ormRepository.findOne({
      where: { email: email.value },
    });

    return ormEntity ? this.mapper.toDomain(ormEntity) : null;
  }

  /**
   * Check if user exists by email
   */
  async existsByEmail(email: Email): Promise<boolean> {
    const count = await this.ormRepository.count({
      where: { email: email.value },
    });

    return count > 0;
  }

  /**
   * Delete user (hard delete - consider soft delete in production)
   */
  async delete(id: UserId): Promise<void> {
    await this.ormRepository.delete({ id: id.value });
  }

  /**
   * Update user role
   */
  async updateRole(userId: string, role: string): Promise<void> {
    await this.ormRepository.update({ id: userId }, { role });
  }
}
