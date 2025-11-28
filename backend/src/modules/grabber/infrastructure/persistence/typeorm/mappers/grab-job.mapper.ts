/**
 * GrabJob Mapper
 * 
 * Infrastructure: Maps between domain entity and ORM entity
 * - Injectable service (instance methods, not static)
 * - toDomain: ORM → Domain
 * - toORM: Domain → ORM
 * - toDomainMany: ORM[] → Domain[]
 * 
 * Reference: INDEX.md Section 3 - Mapper pattern
 */

import { Injectable } from '@nestjs/common';
import { GrabJob } from '../../../../domain/entities/grab-job.entity';
import { GrabJobOrmEntity } from '../entities/grab-job.orm-entity';
import { VideoSource } from '../../../../domain/value-objects/source-url.vo';

@Injectable()
export class GrabJobMapper {
  /**
   * Convert ORM entity to domain entity
   */
  public toDomain(orm: GrabJobOrmEntity): GrabJob {
    return GrabJob.restore(
      orm.id,
      orm.sourceUrl,
      orm.status,
      orm.videoId,
      orm.source as VideoSource,
      orm.title,
      orm.duration,
      orm.downloadedPath,
      orm.errorMessage,
      orm.attempts,
      orm.maxAttempts,
      orm.createdBy,
      orm.createdAt,
      orm.updatedAt,
      orm.completedAt,
    );
  }

  /**
   * Convert domain entity to ORM entity
   */
  public toORM(domain: GrabJob): GrabJobOrmEntity {
    const orm = new GrabJobOrmEntity();
    
    orm.id = domain.id.value;
    orm.sourceUrl = domain.sourceUrl.value;
    orm.status = domain.status.value;
    orm.videoId = domain.videoId;
    orm.source = domain.source;
    orm.title = domain.title;
    orm.duration = domain.duration;
    orm.downloadedPath = domain.downloadedPath;
    orm.errorMessage = domain.errorMessage;
    orm.attempts = domain.attempts;
    orm.maxAttempts = domain.maxAttempts;
    orm.createdBy = domain.createdBy;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    orm.completedAt = domain.completedAt;
    
    return orm;
  }

  /**
   * Convert multiple ORM entities to domain entities
   */
  public toDomainMany(orms: GrabJobOrmEntity[]): GrabJob[] {
    return orms.map(orm => this.toDomain(orm));
  }
}
