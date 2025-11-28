/**
 * Delete Crawler Config Handler
 * 
 * CQRS: Handles deletion of a crawler configuration
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { DeleteCrawlerConfigCommand } from './delete-crawler-config.command';
import {
  ICrawlerConfigRepository,
  CRAWLER_CONFIG_REPOSITORY,
} from '../../../domain/repositories/crawler-config.repository.interface';

@CommandHandler(DeleteCrawlerConfigCommand)
export class DeleteCrawlerConfigHandler
  implements ICommandHandler<DeleteCrawlerConfigCommand, any>
{
  private readonly logger = new Logger(DeleteCrawlerConfigHandler.name);

  constructor(
    @Inject(CRAWLER_CONFIG_REPOSITORY)
    private readonly configRepository: ICrawlerConfigRepository,
  ) {}

  async execute(command: DeleteCrawlerConfigCommand): Promise<any> {
    this.logger.log(`Deleting crawler config: ${command.id}`);

    try {
      await this.configRepository.delete(command.id);

      this.logger.log(`✅ Crawler config deleted: ${command.id}`);

      return { message: 'Config deleted' };
    } catch (error: any) {
      this.logger.error(`Failed to delete crawler config: ${error.message}`);
      throw error;
    }
  }
}
