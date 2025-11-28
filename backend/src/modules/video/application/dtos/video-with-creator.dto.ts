/**
 * Video With Creator DTO
 * 
 * Data Transfer Object for videos with creator information
 * Used in API responses to include user details
 * 
 * STRICT TYPE - NO 'any' allowed per CODING_STANDARDS.md
 */

export interface VideoWithCreatorDto {
  id: string;
  title: string;
  description: string;
  status: string;
  duration: number | null;
  resolution?: string; // Video resolution: 360p, 480p, 720p, 1080p, 4K
  hlsUrl: string | null;
  thumbnailUrl: string | null;
  viewsCount: number;
  uploadedBy: string;
  creator: string; // Username derived from email or username field
  createdAt: Date;
  categories?: Array<{ id: string; name: string; slug: string }>;
  tags?: Array<{ id: string; name: string; slug: string }>;
}

/**
 * Video List Response DTO
 * Paginated response with metadata
 */
export interface VideoListWithCreatorDto {
  videos: VideoWithCreatorDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
