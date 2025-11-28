/**
 * Favorite Repository Interface
 * REFACTORED: Added findByUserWithVideos() for proper data retrieval
 */

import { Favorite } from '../entities/favorite.entity';

export const FAVORITE_REPOSITORY = Symbol('FAVORITE_REPOSITORY');

/**
 * Video data returned with favorite
 */
export interface FavoriteWithVideo {
  id: string;
  userId: string;
  videoId: string;
  createdAt: Date;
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

export interface IFavoriteRepository {
  save(favorite: Favorite): Promise<void>;
  findById(id: string): Promise<Favorite | null>;
  findByUserAndVideo(userId: string, videoId: string): Promise<Favorite | null>;
  findByUser(userId: string, limit: number, offset: number): Promise<{ items: Favorite[]; total: number }>;
  
  /**
   * Find user favorites with full video data (with JOIN)
   * REFACTORED: Proper method instead of raw SQL in handler
   */
  findByUserWithVideos(
    userId: string, 
    limit: number, 
    offset: number
  ): Promise<{ items: FavoriteWithVideo[]; total: number }>;
  
  delete(id: string): Promise<void>;
  deleteByUserAndVideo(userId: string, videoId: string): Promise<void>;
  exists(userId: string, videoId: string): Promise<boolean>;
}
