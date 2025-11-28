/**
 * Get My Videos Comments Query
 * 
 * Application: CQRS Query for retrieving comments on current user's videos
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 */

export class GetMyVideosCommentsQuery {
  constructor(
    public readonly userId: string,
    public readonly limit: number = 50,
    public readonly offset: number = 0,
  ) {}
}
