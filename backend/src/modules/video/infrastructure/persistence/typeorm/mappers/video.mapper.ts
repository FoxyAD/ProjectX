/**
 * Video Mapper
 * 
 * DDD: Maps between Domain Entity and ORM Entity
 * - toDomain: ORM → Domain (with Value Objects)
 * - toORM: Domain → ORM (for persistence)
 * - Critical for maintaining domain encapsulation
 * 
 * Reference: INDEX.md Section 3 - Mapper (Domain ↔ ORM) lines 553-580
 * Reference: ADR-013 - Repository Pattern, Mapper complexity
 */

import { Injectable } from '@nestjs/common';
import { Video } from '../../../../domain/entities/video.entity';
import { VideoOrmEntity } from '../entities/video.orm-entity';

@Injectable()
export class VideoMapper {
  /**
   * Convert ORM Entity to Domain Entity
   * Uses restore() to avoid emitting events
   */
  toDomain(ormEntity: VideoOrmEntity): Video {
    return Video.restore(
      ormEntity.id,
      ormEntity.title,
      ormEntity.description,
      ormEntity.status,
      ormEntity.duration,
      ormEntity.resolution,
      ormEntity.hlsUrl,
      ormEntity.thumbnailUrl,
      ormEntity.viewsCount,
      ormEntity.uploadedBy,
      ormEntity.createdAt,
      ormEntity.updatedAt,
      ormEntity.introStart,
      ormEntity.introEnd,
      ormEntity.outroStart,
      ormEntity.introOutroDetectedAt,
    );
  }

  /**
   * Convert Domain Entity to ORM Entity
   * Extracts values from Value Objects
   */
  toORM(domainEntity: Video): VideoOrmEntity {
    const ormEntity = new VideoOrmEntity();
    ormEntity.id = domainEntity.id.value;
    ormEntity.title = domainEntity.title.value;
    ormEntity.description = domainEntity.description;
    ormEntity.status = domainEntity.status.value;
    ormEntity.duration = domainEntity.duration;
    ormEntity.resolution = domainEntity.resolution ? domainEntity.resolution.getValue() : null;
    ormEntity.hlsUrl = domainEntity.hlsUrl;
    ormEntity.thumbnailUrl = domainEntity.thumbnailUrl;
    ormEntity.viewsCount = domainEntity.viewsCount;
    ormEntity.uploadedBy = domainEntity.uploadedBy;
    ormEntity.createdAt = domainEntity.createdAt;
    ormEntity.updatedAt = domainEntity.updatedAt;
    ormEntity.introStart = domainEntity.introStart;
    ormEntity.introEnd = domainEntity.introEnd;
    ormEntity.outroStart = domainEntity.outroStart;
    ormEntity.introOutroDetectedAt = domainEntity.introOutroDetectedAt;
    return ormEntity;
  }

  /**
   * Batch conversion: ORM → Domain
   */
  toDomainMany(ormEntities: VideoOrmEntity[]): Video[] {
    return ormEntities.map((orm) => this.toDomain(orm));
  }
}
