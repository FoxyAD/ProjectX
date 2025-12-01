/**
 * Track Video View Handler
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { TrackVideoViewCommand } from './track-video-view.command';
import { IWatchHistoryRepository, WATCH_HISTORY_REPOSITORY } from '../../../domain/repositories/watch-history.repository.interface';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../../video/domain/repositories/video.repository.interface';
import { VideoId } from '../../../../video/domain/value-objects/video-id.vo';
import { WatchHistory } from '../../../domain/entities/watch-history.entity';

@CommandHandler(TrackVideoViewCommand)
export class TrackVideoViewHandler implements ICommandHandler<TrackVideoViewCommand> {
  private readonly logger = new Logger(TrackVideoViewHandler.name);

  constructor(
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly historyRepository: IWatchHistoryRepository,
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
  ) {}

  async execute(command: TrackVideoViewCommand): Promise<void> {
    const { userId, videoId, progress } = command;

    try {
      // Check if entry exists
      const existing = await this.historyRepository.findByUserAndVideo(userId, videoId);

      if (existing) {
        // Update existing progress (don't increment views for updates)
        existing.updateProgress(progress);
        await this.historyRepository.save(existing);
        this.logger.log(`Updated view for user ${userId}, video ${videoId}, progress ${progress}%`);
      } else {
        // Create new entry - this is a NEW view
        const history = WatchHistory.create(userId, videoId, progress);
        await this.historyRepository.save(history);
        
        // Increment video view count for NEW views only
        try {
          await this.videoRepository.incrementViews(VideoId.fromString(videoId));
          this.logger.log(`Incremented views for video ${videoId}`);
        } catch (viewError) {
          this.logger.warn(`Failed to increment views for video ${videoId}`, viewError);
          // Don't throw - history was saved successfully
        }
        
        this.logger.log(`Tracked new view for user ${userId}, video ${videoId}, progress ${progress}%`);
      }
    } catch (error) {
      this.logger.error(`Failed to track view for user ${userId}, video ${videoId}`, error);
      throw error;
    }
  }
}
