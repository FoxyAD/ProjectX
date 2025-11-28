/**
 * Search Videos Query
 * 
 * CQRS Query for searching videos with filters
 * Updated: Added resolution, duration, and date filtering
 */

export class SearchVideosQuery {
  constructor(
    public readonly searchTerm?: string,
    public readonly categoryId?: string,
    public readonly tagIds?: string[],
    public readonly status?: 'processing' | 'ready' | 'failed',
    public readonly resolution?: string, // 360p, 480p, 720p, 1080p, 4K
    public readonly minDuration?: number, // Minimum duration in seconds
    public readonly maxDuration?: number, // Maximum duration in seconds
    public readonly uploadedAfter?: Date, // Filter by upload date
    public readonly sortBy?: 'views' | 'date' | 'title', // Sort field
    public readonly sortOrder?: 'ASC' | 'DESC', // Sort direction
    public readonly page: number = 1,
    public readonly limit: number = 20,
  ) {}
}
