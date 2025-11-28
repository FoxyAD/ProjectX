/**
 * Get Videos For Review Query
 * CQRS Query for fetching videos that need moderation
 */

export class GetVideosForReviewQuery {
  constructor(
    public readonly status: string = 'pending', // pending, approved, rejected
    public readonly limit: number = 50,
    public readonly offset: number = 0,
  ) {}
}
