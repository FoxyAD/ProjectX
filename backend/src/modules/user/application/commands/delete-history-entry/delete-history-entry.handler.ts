import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { DeleteHistoryEntryCommand } from './delete-history-entry.command';
import { WATCH_HISTORY_REPOSITORY, IWatchHistoryRepository } from '../../../domain/repositories/watch-history.repository.interface';

@CommandHandler(DeleteHistoryEntryCommand)
export class DeleteHistoryEntryHandler implements ICommandHandler<DeleteHistoryEntryCommand, void> {
  private readonly logger = new Logger(DeleteHistoryEntryHandler.name);

  constructor(
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
  ) {}

  async execute(command: DeleteHistoryEntryCommand): Promise<void> {
    const { entryId } = command;
    
    try {
      await this.watchHistoryRepository.delete(entryId);
      this.logger.log(`Deleted watch history entry ${entryId}`);
    } catch (error) {
      this.logger.error(`Failed to delete watch history entry ${entryId}`, error);
      throw error;
    }
  }
}
