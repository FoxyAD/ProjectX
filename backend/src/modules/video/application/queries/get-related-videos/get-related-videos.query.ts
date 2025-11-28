/**
 * Get Related Videos Query
 * 
 * Retrieves videos related to a specific video based on:
 * - Same categories
 * - Same tags
 * - Similar titles
 */

export class GetRelatedVideosQuery {
  constructor(
    public readonly videoId: string,
    public readonly limit: number = 12,
  ) {}
}
