/**
 * Create Crawler Config Handler
 * 
 * CQRS: Handles crawler configuration creation
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CreateCrawlerConfigCommand } from './create-crawler-config.command';
import {
  ICrawlerConfigRepository,
  CRAWLER_CONFIG_REPOSITORY,
} from '../../../domain/repositories/crawler-config.repository.interface';
import { CrawlerConfig, CrawlSite } from '../../../domain/entities/crawler-config.entity';

@CommandHandler(CreateCrawlerConfigCommand)
export class CreateCrawlerConfigHandler
  implements ICommandHandler<CreateCrawlerConfigCommand, any>
{
  private readonly logger = new Logger(CreateCrawlerConfigHandler.name);

  constructor(
    @Inject(CRAWLER_CONFIG_REPOSITORY)
    private readonly configRepository: ICrawlerConfigRepository,
  ) {}

  async execute(command: CreateCrawlerConfigCommand): Promise<any> {
    this.logger.log(`Creating crawler config for site: ${command.site}`);

    try {
      const config = CrawlerConfig.create(
        command.site as CrawlSite,
        command.categoryUrl,
        command.maxVideosPerRun,
        command.cronSchedule,
        command.localCategoryId,
      );

      await this.configRepository.save(config);

      this.logger.log(`✅ Crawler config created: ${config.id}`);

      return {
        id: config.id,
        message: 'Crawler config created successfully',
      };
    } catch (error: any) {
      this.logger.error(`Failed to create crawler config: ${error.message}`);
      throw error;
    }
  }
}
