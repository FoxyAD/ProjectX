import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { ClearWatchHistoryCommand } from './clear-watch-history.command';
import { WATCH_HISTORY_REPOSITORY, IWatchHistoryRepository } from '../../../domain/repositories/watch-history.repository.interface';

@CommandHandler(ClearWatchHistoryCommand)
export class ClearWatchHistoryHandler implements ICommandHandler<ClearWatchHistoryCommand, void> {
  private readonly logger = new Logger(ClearWatchHistoryHandler.name);

  constructor(
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
  ) {}

  async execute(command: ClearWatchHistoryCommand): Promise<void> {
    const { userId } = command;
    
    try {
      await this.watchHistoryRepository.deleteByUser(userId);
      this.logger.log(`Cleared watch history for user ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to clear watch history for user ${userId}`, error);
      throw error;
    }
  }
}
