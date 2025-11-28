/**
 * Crawler Config Repository Interface
 * 
 * DDD: Domain interface for crawler config persistence
 */

import { CrawlerConfig, CrawlSite, CrawlStatus } from '../entities/crawler-config.entity';

export const CRAWLER_CONFIG_REPOSITORY = Symbol('CRAWLER_CONFIG_REPOSITORY');

export interface ICrawlerConfigRepository {
  save(config: CrawlerConfig): Promise<void>;
  findById(id: string): Promise<CrawlerConfig | null>;
  findAll(): Promise<CrawlerConfig[]>;
  findBySite(site: CrawlSite): Promise<CrawlerConfig[]>;
  findByStatus(status: CrawlStatus): Promise<CrawlerConfig[]>;
  findActiveConfigs(): Promise<CrawlerConfig[]>;
  delete(id: string): Promise<void>;
}
