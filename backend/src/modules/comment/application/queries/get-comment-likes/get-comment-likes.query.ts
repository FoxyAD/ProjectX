/**
 * Get Comment Likes Query
 */

export class GetCommentLikesQuery {
  constructor(
    public readonly commentId: string,
    public readonly userId?: string, // Optional: to check if current user liked
  ) {}
}
