/**
 * Favorite Entity
 * 
 * User's favorite videos
 */

import { v4 as uuidv4 } from 'uuid';

export class Favorite {
  private _id: string;
  private _userId: string;
  private _videoId: string;
  private _createdAt: Date;

  private constructor(
    id: string,
    userId: string,
    videoId: string,
    createdAt: Date,
  ) {
    this._id = id;
    this._userId = userId;
    this._videoId = videoId;
    this._createdAt = createdAt;
  }

  /**
   * Create new favorite
   */
  public static create(userId: string, videoId: string): Favorite {
    return new Favorite(uuidv4(), userId, videoId, new Date());
  }

  /**
   * Restore from database
   */
  public static restore(
    id: string,
    userId: string,
    videoId: string,
    createdAt: Date,
  ): Favorite {
    return new Favorite(id, userId, videoId, createdAt);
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

  get createdAt(): Date {
    return this._createdAt;
  }
}
