/**
 * TranscodeJob Repository Implementation
 * 
 * Infrastructure: Implements ITranscodeJobRepository using TypeORM
 * - Uses TranscodeJobMapper for domain ↔ ORM conversion
 * - Publishes domain events via EventBus
 * 
 * Reference: ADR-013 - Repository Pattern
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventBus } from '@nestjs/cqrs';
import { ITranscodeJobRepository } from '../../../../domain/repositories/transcode-job.repository.interface';
import { TranscodeJob } from '../../../../domain/entities/transcode-job.entity';
import { TranscodeStatus } from '../../../../domain/value-objects/transcode-status.vo';
import { TranscodeJobOrmEntity } from '../entities/transcode-job.orm-entity';
import { TranscodeJobMapper } from '../mappers/transcode-job.mapper';

@Injectable()
export class TranscodeJobRepository implements ITranscodeJobRepository {
  constructor(
    @InjectRepository(TranscodeJobOrmEntity)
    private readonly repository: Repository<TranscodeJobOrmEntity>,
    private readonly mapper: TranscodeJobMapper,
    private readonly eventBus: EventBus,
  ) {}

  async save(transcodeJob: TranscodeJob): Promise<void> {
    const orm = this.mapper.toORM(transcodeJob);
    await this.repository.save(orm);

    // Publish domain events
    const events = transcodeJob.domainEvents;
    for (const event of events) {
      await this.eventBus.publish(event);
    }
    transcodeJob.clearEvents();
  }

  async findById(id: string): Promise<TranscodeJob | null> {
    const orm = await this.repository.findOne({ where: { id } });
    return orm ? this.mapper.toDomain(orm) : null;
  }

  async findByVideoId(videoId: string): Promise<TranscodeJob[]> {
    const orms = await this.repository.find({
      where: { videoId },
      order: { createdAt: 'DESC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async findByStatus(status: TranscodeStatus, limit: number = 50): Promise<TranscodeJob[]> {
    const orms = await this.repository.find({
      where: { status: status.value },
      take: limit,
      order: { createdAt: 'ASC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async findPendingJobs(limit: number = 10): Promise<TranscodeJob[]> {
    const orms = await this.repository.find({
      where: { status: 'pending' },
      take: limit,
      order: { createdAt: 'ASC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
