/**
 * Crawler Config Repository Implementation
 * 
 * TypeORM implementation of ICrawlerConfigRepository
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICrawlerConfigRepository } from '../../../../domain/repositories/crawler-config.repository.interface';
import { CrawlerConfig, CrawlSite, CrawlStatus } from '../../../../domain/entities/crawler-config.entity';
import { CrawlerConfigOrmEntity } from '../entities/crawler-config.orm-entity';
import { CrawlerConfigMapper } from '../mappers/crawler-config.mapper';

@Injectable()
export class CrawlerConfigRepository implements ICrawlerConfigRepository {
  constructor(
    @InjectRepository(CrawlerConfigOrmEntity)
    private readonly repository: Repository<CrawlerConfigOrmEntity>,
    private readonly mapper: CrawlerConfigMapper,
  ) {}

  async save(config: CrawlerConfig): Promise<void> {
    const orm = this.mapper.toORM(config);
    await this.repository.save(orm);
  }

  async findById(id: string): Promise<CrawlerConfig | null> {
    const orm = await this.repository.findOne({ where: { id } });
    return orm ? this.mapper.toDomain(orm) : null;
  }

  async findAll(): Promise<CrawlerConfig[]> {
    const orms = await this.repository.find({
      order: { createdAt: 'DESC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async findBySite(site: CrawlSite): Promise<CrawlerConfig[]> {
    const orms = await this.repository.find({
      where: { site },
      order: { createdAt: 'DESC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async findByStatus(status: CrawlStatus): Promise<CrawlerConfig[]> {
    const orms = await this.repository.find({
      where: { status },
      order: { createdAt: 'DESC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async findActiveConfigs(): Promise<CrawlerConfig[]> {
    const orms = await this.repository.find({
      where: { status: CrawlStatus.ACTIVE },
      order: { nextCrawlAt: 'ASC' },
    });
    return this.mapper.toDomainMany(orms);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
