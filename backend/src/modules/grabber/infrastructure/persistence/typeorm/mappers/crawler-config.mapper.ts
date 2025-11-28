/**
 * Crawler Config Mapper
 * 
 * Maps between domain entity and ORM entity
 */

import { Injectable } from '@nestjs/common';
import { CrawlerConfig, CrawlSite, CrawlStatus } from '../../../../domain/entities/crawler-config.entity';
import { CrawlerConfigOrmEntity } from '../entities/crawler-config.orm-entity';

@Injectable()
export class CrawlerConfigMapper {
  toDomain(orm: CrawlerConfigOrmEntity): CrawlerConfig {
    return CrawlerConfig.restore(
      orm.id,
      orm.site as CrawlSite,
      orm.status as CrawlStatus,
      orm.categoryUrl,
      orm.localCategoryId,
      orm.maxVideosPerRun,
      orm.cronSchedule,
      orm.lastCrawledAt,
      orm.nextCrawlAt,
      orm.totalVideosGrabbed,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  toORM(domain: CrawlerConfig): CrawlerConfigOrmEntity {
    const orm = new CrawlerConfigOrmEntity();
    orm.id = domain.id;
    orm.site = domain.site;
    orm.status = domain.status;
    orm.categoryUrl = domain.categoryUrl;
    orm.localCategoryId = domain.localCategoryId;
    orm.maxVideosPerRun = domain.maxVideosPerRun;
    orm.cronSchedule = domain.cronSchedule;
    orm.lastCrawledAt = domain.lastCrawledAt;
    orm.nextCrawlAt = domain.nextCrawlAt;
    orm.totalVideosGrabbed = domain.totalVideosGrabbed;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }

  toDomainMany(orms: CrawlerConfigOrmEntity[]): CrawlerConfig[] {
    return orms.map(orm => this.toDomain(orm));
  }
}
