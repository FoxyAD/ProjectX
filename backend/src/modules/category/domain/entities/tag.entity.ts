/**
 * Tag Entity
 * 
 * Represents a video tag (e.g., "blonde", "anal", "outdoor")
 * Tags are more specific than categories
 */

import { v4 as uuidv4 } from 'uuid';

export class Tag {
  private _id: string;
  private _name: string;
  private _slug: string;
  private _videoCount: number;
  private _createdAt: Date;

  private constructor(
    id: string,
    name: string,
    slug: string,
    videoCount: number,
    createdAt: Date,
  ) {
    this._id = id;
    this._name = name;
    this._slug = slug;
    this._videoCount = videoCount;
    this._createdAt = createdAt;
  }

  /**
   * Create new tag
   */
  public static create(name: string): Tag {
    const id = uuidv4();
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

    return new Tag(id, name, slug, 0, new Date());
  }

  /**
   * Restore from database
   */
  public static restore(
    id: string,
    name: string,
    slug: string,
    videoCount: number,
    createdAt: Date,
  ): Tag {
    return new Tag(id, name, slug, videoCount, createdAt);
  }

  /**
   * Increment video count
   */
  public incrementVideoCount(): void {
    this._videoCount += 1;
  }

  /**
   * Decrement video count
   */
  public decrementVideoCount(): void {
    if (this._videoCount > 0) {
      this._videoCount -= 1;
    }
  }

  // Getters
  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get slug(): string {
    return this._slug;
  }

  get videoCount(): number {
    return this._videoCount;
  }

  get createdAt(): Date {
    return this._createdAt;
  }
}
