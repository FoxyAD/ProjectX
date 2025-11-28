/**
 * Get All Crawler Configs Handler
 * 
 * CQRS: Query handler for retrieving all crawler configurations
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetAllCrawlerConfigsQuery } from './get-all-crawler-configs.query';
import {
  ICrawlerConfigRepository,
  CRAWLER_CONFIG_REPOSITORY,
} from '../../../domain/repositories/crawler-config.repository.interface';

@QueryHandler(GetAllCrawlerConfigsQuery)
export class GetAllCrawlerConfigsHandler
  implements IQueryHandler<GetAllCrawlerConfigsQuery>
{
  constructor(
    @Inject(CRAWLER_CONFIG_REPOSITORY)
    private readonly configRepository: ICrawlerConfigRepository,
  ) {}

  async execute(): Promise<any> {
    const configs = await this.configRepository.findAll();

    return {
      configs: configs.map((c) => ({
        id: c.id,
        site: c.site,
        status: c.status,
        categoryUrl: c.categoryUrl,
        localCategoryId: c.localCategoryId,
        maxVideosPerRun: c.maxVideosPerRun,
        cronSchedule: c.cronSchedule,
        lastCrawledAt: c.lastCrawledAt,
        nextCrawlAt: c.nextCrawlAt,
        totalVideosGrabbed: c.totalVideosGrabbed,
        createdAt: c.createdAt,
      })),
    };
  }
}
