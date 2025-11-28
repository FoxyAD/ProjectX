/**
 * TranscodeJob Mapper
 * 
 * Infrastructure: Maps between domain entity and ORM entity
 * - Injectable service (instance methods)
 * - toDomain: ORM → Domain
 * - toORM: Domain → ORM
 * 
 * Reference: INDEX.md Section 3 - Mapper pattern
 */

import { Injectable } from '@nestjs/common';
import { TranscodeJob } from '../../../../domain/entities/transcode-job.entity';
import { TranscodeJobOrmEntity } from '../entities/transcode-job.orm-entity';

@Injectable()
export class TranscodeJobMapper {
  /**
   * Convert ORM entity to domain entity
   */
  public toDomain(orm: TranscodeJobOrmEntity): TranscodeJob {
    return TranscodeJob.restore(
      orm.id,
      orm.videoId,
      orm.sourceVideoPath,
      orm.status,
      orm.qualities,
      orm.completedQualities,
      orm.hlsMasterPlaylistUrl,
      orm.thumbnailUrl,
      orm.outputDirectory,
      orm.errorMessage,
      orm.attempts,
      orm.maxAttempts,
      orm.createdAt,
      orm.updatedAt,
      orm.completedAt,
    );
  }

  /**
   * Convert domain entity to ORM entity
   */
  public toORM(domain: TranscodeJob): TranscodeJobOrmEntity {
    const orm = new TranscodeJobOrmEntity();
    
    orm.id = domain.id.value;
    orm.videoId = domain.videoId;
    orm.sourceVideoPath = domain.sourceVideoPath;
    orm.status = domain.status.value;
    orm.qualities = domain.qualities;
    orm.completedQualities = domain.completedQualities;
    orm.hlsMasterPlaylistUrl = domain.hlsMasterPlaylistUrl;
    orm.thumbnailUrl = domain.thumbnailUrl;
    orm.outputDirectory = domain.outputDirectory;
    orm.errorMessage = domain.errorMessage;
    orm.attempts = domain.attempts;
    orm.maxAttempts = domain.maxAttempts;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    orm.completedAt = domain.completedAt;
    
    return orm;
  }

  /**
   * Convert multiple ORM entities to domain entities
   */
  public toDomainMany(orms: TranscodeJobOrmEntity[]): TranscodeJob[] {
    return orms.map(orm => this.toDomain(orm));
  }
}
