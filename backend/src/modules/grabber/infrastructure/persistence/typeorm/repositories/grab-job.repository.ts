/**
 * GrabJob Repository Implementation
 * 
 * Infrastructure: Implements IGrabJobRepository using TypeORM
 * - Uses GrabJobMapper for domain ↔ ORM conversion
 * - Publishes domain events via EventBus
 * - No business logic (only persistence)
 * 
 * Reference: ADR-013 - Repository Pattern
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventBus } from '@nestjs/cqrs';
import { IGrabJobRepository } from '../../../../domain/repositories/grab-job.repository.interface';
import { GrabJob } from '../../../../domain/entities/grab-job.entity';
import { GrabStatus } from '../../../../domain/value-objects/grab-status.vo';
import { GrabJobOrmEntity } from '../entities/grab-job.orm-entity';
import { GrabJobMapper } from '../mappers/grab-job.mapper';

@Injectable()
export class GrabJobRepository implements IGrabJobRepository {
  constructor(
    @InjectRepository(GrabJobOrmEntity)
    private readonly repository: Repository<GrabJobOrmEntity>,
    private readonly mapper: GrabJobMapper,
    private readonly eventBus: EventBus,
  ) {}

  async save(grabJob: GrabJob): Promise<void> {
    const orm = this.mapper.toORM(grabJob);
    await this.repository.save(orm);

    // Publish domain events
    const events = grabJob.domainEvents;
    for (const event of events) {
      await this.eventBus.publish(event);
    }
    grabJob.clearEvents();
  }

  async findById(id: string): Promise<GrabJob | null> {
    const orm = await this.repository.findOne({ where: { id } });
    return orm ? this.mapper.toDomain(orm) : null;
  }

  async findByStatus(status: GrabStatus, limit: number = 50): Promise<GrabJob[]> {
    const orms = await this.repository.find({
      where: { status: status.value },
      take: limit,
      order: { createdAt: 'ASC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async findByCreator(userId: string, limit: number = 20, offset: number = 0): Promise<GrabJob[]> {
    const orms = await this.repository.find({
      where: { createdBy: userId },
      take: limit,
      skip: offset,
      order: { createdAt: 'DESC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async findPendingJobs(limit: number = 10): Promise<GrabJob[]> {
    const orms = await this.repository.find({
      where: { status: 'pending' },
      take: limit,
      order: { createdAt: 'ASC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async existsByUrl(sourceUrl: string): Promise<boolean> {
    const count = await this.repository.count({
      where: { sourceUrl },
    });
    return count > 0;
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async countByStatus(status: GrabStatus): Promise<number> {
    return this.repository.count({
      where: { status: status.value },
    });
  }

  async findByUserId(userId: string, limit: number = 20, offset: number = 0): Promise<GrabJob[]> {
    // Alias for findByCreator
    return this.findByCreator(userId, limit, offset);
  }

  async countByUserId(userId: string): Promise<number> {
    return this.repository.count({
      where: { createdBy: userId },
    });
  }

  async findByVideoId(videoId: string): Promise<GrabJob[]> {
    const orms = await this.repository.find({
      where: { videoId },
      order: { createdAt: 'DESC' },
    });
    return this.mapper.toDomainMany(orms);
  }
}
