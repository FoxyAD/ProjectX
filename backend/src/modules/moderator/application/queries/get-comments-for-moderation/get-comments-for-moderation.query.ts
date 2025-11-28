/**
 * Get Comments For Moderation Query
 * CQRS Query for fetching comments that need moderation
 */

export class GetCommentsForModerationQuery {
  constructor(
    public readonly status: string = 'all', // all, pending, approved, rejected
    public readonly limit: number = 50,
    public readonly offset: number = 0,
  ) {}
}
