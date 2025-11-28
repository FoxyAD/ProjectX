/**
 * Watch History Entity
 * 
 * Tracks user video viewing history
 */

import { v4 as uuidv4 } from 'uuid';

export class WatchHistory {
  private _id: string;
  private _userId: string;
  private _videoId: string;
  private _watchedAt: Date;
  private _progress: number; // 0-100 percentage

  private constructor(
    id: string,
    userId: string,
    videoId: string,
    watchedAt: Date,
    progress: number,
  ) {
    this._id = id;
    this._userId = userId;
    this._videoId = videoId;
    this._watchedAt = watchedAt;
    this._progress = Math.min(Math.max(progress, 0), 100); // Clamp 0-100
  }

  /**
   * Create new watch history entry
   */
  public static create(
    userId: string,
    videoId: string,
    progress: number = 0,
  ): WatchHistory {
    return new WatchHistory(
      uuidv4(),
      userId,
      videoId,
      new Date(),
      progress,
    );
  }

  /**
   * Restore from database
   */
  public static restore(
    id: string,
    userId: string,
    videoId: string,
    watchedAt: Date,
    progress: number,
  ): WatchHistory {
    return new WatchHistory(id, userId, videoId, watchedAt, progress);
  }

  /**
   * Update viewing progress
   */
  public updateProgress(progress: number): void {
    this._progress = Math.min(Math.max(progress, 0), 100);
    this._watchedAt = new Date(); // Update timestamp
  }

  // Getters
  get id(): string {
    return this._id;
  }

  get userId(): string {
    return this._userId;
  }

  get videoId(): string {
    return this._videoId;
  }

  get watchedAt(): Date {
    return this._watchedAt;
  }

  get progress(): number {
    return this._progress;
  }
}
