/**
 * Get Video By ID Query
 * 
 * CQRS: Query for retrieving video by ID
 * Updated: Added userId for user-specific data (like/favorite status)
 * Reference: ADR-011 - CQRS, Read Side
 */

export class GetVideoByIdQuery {
  constructor(
    public readonly videoId: string,
    public readonly userId?: string, // Optional: for authenticated users
  ) {}
}
