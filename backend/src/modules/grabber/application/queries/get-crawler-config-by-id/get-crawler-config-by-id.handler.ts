/**
 * Get Crawler Config By ID Handler
 * 
 * CQRS: Query handler for retrieving a specific crawler configuration
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { GetCrawlerConfigByIdQuery } from './get-crawler-config-by-id.query';
import {
  ICrawlerConfigRepository,
  CRAWLER_CONFIG_REPOSITORY,
} from '../../../domain/repositories/crawler-config.repository.interface';

@QueryHandler(GetCrawlerConfigByIdQuery)
export class GetCrawlerConfigByIdHandler
  implements IQueryHandler<GetCrawlerConfigByIdQuery>
{
  constructor(
    @Inject(CRAWLER_CONFIG_REPOSITORY)
    private readonly configRepository: ICrawlerConfigRepository,
  ) {}

  async execute(query: GetCrawlerConfigByIdQuery): Promise<any> {
    const config = await this.configRepository.findById(query.id);

    if (!config) {
      throw new NotFoundException('Config not found');
    }

    return {
      id: config.id,
      site: config.site,
      status: config.status,
      categoryUrl: config.categoryUrl,
      localCategoryId: config.localCategoryId,
      maxVideosPerRun: config.maxVideosPerRun,
      cronSchedule: config.cronSchedule,
      lastCrawledAt: config.lastCrawledAt,
      nextCrawlAt: config.nextCrawlAt,
      totalVideosGrabbed: config.totalVideosGrabbed,
      createdAt: config.createdAt,
    };
  }
}
