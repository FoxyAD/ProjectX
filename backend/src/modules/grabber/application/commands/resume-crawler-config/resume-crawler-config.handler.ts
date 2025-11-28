/**
 * Resume Crawler Config Handler
 * 
 * CQRS: Handles resuming a paused crawler configuration
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException, Logger } from '@nestjs/common';
import { ResumeCrawlerConfigCommand } from './resume-crawler-config.command';
import {
  ICrawlerConfigRepository,
  CRAWLER_CONFIG_REPOSITORY,
} from '../../../domain/repositories/crawler-config.repository.interface';

@CommandHandler(ResumeCrawlerConfigCommand)
export class ResumeCrawlerConfigHandler
  implements ICommandHandler<ResumeCrawlerConfigCommand, any>
{
  private readonly logger = new Logger(ResumeCrawlerConfigHandler.name);

  constructor(
    @Inject(CRAWLER_CONFIG_REPOSITORY)
    private readonly configRepository: ICrawlerConfigRepository,
  ) {}

  async execute(command: ResumeCrawlerConfigCommand): Promise<any> {
    this.logger.log(`Resuming crawler config: ${command.id}`);

    try {
      const config = await this.configRepository.findById(command.id);
      if (!config) {
        throw new NotFoundException('Config not found');
      }

      config.resume();
      await this.configRepository.save(config);

      this.logger.log(`✅ Crawler config resumed: ${command.id}`);

      return { message: 'Config resumed' };
    } catch (error: any) {
      this.logger.error(`Failed to resume crawler config: ${error.message}`);
      throw error;
    }
  }
}
