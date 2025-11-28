/**
 * Pause Crawler Config Handler
 * 
 * CQRS: Handles pausing a crawler configuration
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException, Logger } from '@nestjs/common';
import { PauseCrawlerConfigCommand } from './pause-crawler-config.command';
import {
  ICrawlerConfigRepository,
  CRAWLER_CONFIG_REPOSITORY,
} from '../../../domain/repositories/crawler-config.repository.interface';

@CommandHandler(PauseCrawlerConfigCommand)
export class PauseCrawlerConfigHandler
  implements ICommandHandler<PauseCrawlerConfigCommand, any>
{
  private readonly logger = new Logger(PauseCrawlerConfigHandler.name);

  constructor(
    @Inject(CRAWLER_CONFIG_REPOSITORY)
    private readonly configRepository: ICrawlerConfigRepository,
  ) {}

  async execute(command: PauseCrawlerConfigCommand): Promise<any> {
    this.logger.log(`Pausing crawler config: ${command.id}`);

    try {
      const config = await this.configRepository.findById(command.id);
      if (!config) {
        throw new NotFoundException('Config not found');
      }

      config.pause();
      await this.configRepository.save(config);

      this.logger.log(`✅ Crawler config paused: ${command.id}`);

      return { message: 'Config paused' };
    } catch (error: any) {
      this.logger.error(`Failed to pause crawler config: ${error.message}`);
      throw error;
    }
  }
}
