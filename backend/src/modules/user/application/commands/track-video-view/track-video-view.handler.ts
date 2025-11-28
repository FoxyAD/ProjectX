/**
 * Track Video View Handler
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { TrackVideoViewCommand } from './track-video-view.command';
import { IWatchHistoryRepository, WATCH_HISTORY_REPOSITORY } from '../../../domain/repositories/watch-history.repository.interface';
import { WatchHistory } from '../../../domain/entities/watch-history.entity';

@CommandHandler(TrackVideoViewCommand)
export class TrackVideoViewHandler implements ICommandHandler<TrackVideoViewCommand> {
  private readonly logger = new Logger(TrackVideoViewHandler.name);

  constructor(
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly historyRepository: IWatchHistoryRepository,
  ) {}

  async execute(command: TrackVideoViewCommand): Promise<void> {
    const { userId, videoId, progress } = command;

    try {
      // Check if entry exists
      const existing = await this.historyRepository.findByUserAndVideo(userId, videoId);

      if (existing) {
        // Update existing progress
        existing.updateProgress(progress);
        await this.historyRepository.save(existing);
        this.logger.log(`Updated view for user ${userId}, video ${videoId}, progress ${progress}%`);
      } else {
        // Create new entry
        const history = WatchHistory.create(userId, videoId, progress);
        await this.historyRepository.save(history);
        this.logger.log(`Tracked view for user ${userId}, video ${videoId}, progress ${progress}%`);
      }
    } catch (error) {
      this.logger.error(`Failed to track view for user ${userId}, video ${videoId}`, error);
      throw error;
      // Create new entry
      const history = WatchHistory.create(userId, videoId, progress);
      await this.historyRepository.save(history);
    }
  }
}
