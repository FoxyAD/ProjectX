/**
 * Get My Videos Query
 * 
 * Application: CQRS Query for retrieving current user's uploaded videos
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 */

export class GetMyVideosQuery {
  constructor(
    public readonly userId: string,
    public readonly limit: number = 50,
    public readonly offset: number = 0,
  ) {}
}
