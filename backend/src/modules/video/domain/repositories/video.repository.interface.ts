/**
 * Video Repository Interface (Port)
 * 
 * DDD: Repository pattern - domain defines interface, infrastructure implements
 * - Domain layer dependency inversion
 * - Infrastructure depends on domain (not vice versa)
 * - Allows swapping database without changing domain
 * 
 * Reference: INDEX.md Section 3 - Repository Pattern
 * Reference: ADR-013 - Repository Pattern
 */

import { Video } from '../entities/video.entity';
import { VideoId } from '../value-objects/video-id.vo';
// Import VideoOrmEntity for searchWithUser return type
// This is an acceptable compromise for query optimization per Clean Architecture pragmatism
import type { VideoOrmEntity } from '../../infrastructure/persistence/typeorm/entities/video.orm-entity';

// Injection token for DI container
export const VIDEO_REPOSITORY = Symbol('VIDEO_REPOSITORY');

export interface IVideoRepository {
  /**
   * Save video (create or update)
   * Publishes domain events after successful save
   */
  save(video: Video): Promise<void>;

  /**
   * Find video by ID
   */
  findById(id: VideoId): Promise<Video | null>;

  /**
   * Find videos by uploader (User ID)
   */
  findByUploader(uploaderId: string): Promise<Video[]>;

  /**
   * Find all ready videos (for listing)
   */
  findAllReady(limit: number, offset: number): Promise<Video[]>;

  /**
   * Check if video exists by ID
   */
  exists(id: VideoId): Promise<boolean>;

  /**
   * Delete video
   */
  delete(id: VideoId): Promise<void>;

  /**
   * Search videos with filters and pagination
   */
  search(params: {
    searchTerm?: string;
    categoryId?: string;
    tagIds?: string[];
    status?: string;
    limit: number;
    offset: number;
  }): Promise<{ videos: Video[]; total: number }>;

  /**
   * Search videos with user relation loaded (for API responses)
   * Returns VideoOrmEntity array from infrastructure layer
   * Note: This breaks pure domain isolation but is acceptable for query optimization
   * Updated: Added resolution, duration, date filtering and sorting
   */
  searchWithUser(params: {
    searchTerm?: string;
    categoryId?: string;
    tagIds?: string[];
    status?: string;
    resolution?: string; // 360p, 480p, 720p, 1080p, 4K
    minDuration?: number; // Minimum duration in seconds
    maxDuration?: number; // Maximum duration in seconds
    uploadedAfter?: Date; // Filter by upload date
    sortBy?: 'views' | 'date' | 'title'; // Sort field
    sortOrder?: 'ASC' | 'DESC'; // Sort direction
    limit: number;
    offset: number;
  }): Promise<{ videos: VideoOrmEntity[]; total: number }>;

  /**
   * Update NSFW detection data for a video
   */
  updateNSFWData(
    id: VideoId,
    contentRating: string,
    nsfwScore: number,
    detectedAt: Date,
  ): Promise<void>;

  /**
   * Find video by hash for duplicate detection
   */
  findByHash(hash: string): Promise<Video | null>;

  /**
   * Update video hash
   */
  updateVideoHash(id: VideoId, hash: string): Promise<void>;

  /**
   * Update intro/outro detection data
   */
  updateIntroOutroData(
    id: VideoId,
    introStart: number | null,
    introEnd: number | null,
    outroStart: number | null,
    detectedAt: Date,
  ): Promise<void>;

  /**
   * Increment view count for a video
   */
  incrementViews(id: VideoId): Promise<void>;
}
