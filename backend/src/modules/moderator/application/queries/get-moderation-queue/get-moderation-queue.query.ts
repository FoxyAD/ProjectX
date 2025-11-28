/**
 * Get Moderation Queue Query
 * 
 * Application: CQRS Query for retrieving pending moderation items
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 */

export class GetModerationQueueQuery {
  constructor(
    public readonly limit: number = 50,
    public readonly offset: number = 0,
  ) {}
}
