/**
 * User Mapper
 * 
 * DDD: Maps between Domain Entity and ORM Entity
 * - toDomain: ORM → Domain (with Value Objects)
 * - toORM: Domain → ORM (for persistence)
 * - Critical for maintaining domain encapsulation
 * 
 * Reference: INDEX.md Section 3 - Mapper (Domain ↔ ORM)
 * Reference: ADR-013 - Repository Pattern, Mapper complexity
 */

import { Injectable } from '@nestjs/common';
import { User, UserStatus } from '../../../../domain/entities/user.entity';
import { UserOrmEntity } from '../entities/user.orm-entity';

@Injectable()
export class UserMapper {
  /**
   * Convert ORM Entity to Domain Entity
   * Uses restore() to avoid emitting events
   */
  toDomain(ormEntity: UserOrmEntity): User {
    return User.restore(
      ormEntity.id,
      ormEntity.email,
      ormEntity.password,
      ormEntity.role,
      (ormEntity.status as UserStatus) || 'ACTIVE',
      ormEntity.createdAt,
      ormEntity.updatedAt,
      ormEntity.banReason,
      ormEntity.bannedAt,
      ormEntity.bannedBy,
    );
  }

  /**
   * Convert Domain Entity to ORM Entity
   * Extracts values from Value Objects
   */
  toORM(domainEntity: User): UserOrmEntity {
    const ormEntity = new UserOrmEntity();
    ormEntity.id = domainEntity.id.value;
    ormEntity.email = domainEntity.email.value;
    ormEntity.password = domainEntity.password.hashedValue;
    ormEntity.role = domainEntity.role.value;
    ormEntity.status = domainEntity.status;
    ormEntity.banReason = domainEntity.banReason;
    ormEntity.bannedAt = domainEntity.bannedAt;
    ormEntity.bannedBy = domainEntity.bannedBy;
    ormEntity.createdAt = domainEntity.createdAt;
    ormEntity.updatedAt = domainEntity.updatedAt;
    return ormEntity;
  }

  /**
   * Batch conversion: ORM → Domain
   */
  toDomainMany(ormEntities: UserOrmEntity[]): User[] {
    return ormEntities.map((orm) => this.toDomain(orm));
  }
}
