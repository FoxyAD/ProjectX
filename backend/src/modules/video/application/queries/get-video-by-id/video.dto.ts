/**
 * Video DTO (Data Transfer Object)
 * 
 * CQRS: Read model for queries
 * - Simple data structure (no domain logic)
 * - For API responses
 * Updated: Added user-specific interaction status
 * 
 * Reference: ADR-011 - CQRS, Read Side DTOs
 */

export class VideoDto {
  id!: string;
  title!: string;
  description!: string;
  status!: string;
  duration!: number | null;
  resolution?: string; // Video resolution: 360p, 480p, 720p, 1080p, 4K
  hlsUrl!: string | null;
  thumbnailUrl!: string | null;
  viewsCount!: number;
  uploadedBy!: string;
  createdAt!: Date;
  updatedAt!: Date;
  
  // User-specific interaction status (only if authenticated)
  userHasLiked?: boolean; // True if current user liked this video
  userHasFavorited?: boolean; // True if current user favorited this video
  
  // Tags for video categorization (Phase 5.2)
  tags?: Array<{ id: string; name: string; slug: string }>;
  creator?: string; // Creator username (extracted from email)
  likesCount?: number; // Total likes count
}
