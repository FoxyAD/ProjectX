/**
 * Watch History Repository Interface
 * REFACTORED: Added findByUserWithVideos() for proper data retrieval
 */

import { WatchHistory } from '../entities/watch-history.entity';

export const WATCH_HISTORY_REPOSITORY = Symbol('WATCH_HISTORY_REPOSITORY');

/**
 * History entry with full video data
 */
export interface HistoryWithVideo {
  id: string;
  userId: string;
  videoId: string;
  watchedAt: Date;
  progress: number;
  // Video data
  video: {
    id: string;
    title: string;
    description: string;
    thumbnailUrl: string | null;
    duration: number;
    viewsCount: number;
    status: string;
    hlsUrl: string | null;
    createdAt: Date;
    uploadedBy: string;
    creatorEmail?: string;
    creatorDisplayName?: string;
    creatorUsername?: string;
  } | null;
}

export interface IWatchHistoryRepository {
  save(history: WatchHistory): Promise<void>;
  findById(id: string): Promise<WatchHistory | null>;
  findByUserAndVideo(userId: string, videoId: string): Promise<WatchHistory | null>;
  findByUser(userId: string, limit: number, offset: number): Promise<{ items: WatchHistory[]; total: number }>;
  
  /**
   * Find user history with full video data (with JOIN)
   * REFACTORED: Proper method instead of raw SQL in handler
   */
  findByUserWithVideos(
    userId: string,
    limit: number,
    offset: number
  ): Promise<{ items: HistoryWithVideo[]; total: number }>;
  
  delete(id: string): Promise<void>;
  deleteByUser(userId: string): Promise<void>;
}
