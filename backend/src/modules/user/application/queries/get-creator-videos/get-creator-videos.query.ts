/**
 * Get Creator Videos Query
 * 
 * CQRS Query for fetching all videos uploaded by a creator
 * Per CODING_STANDARDS.md - Queries in application layer
 */

export class GetCreatorVideosQuery {
  constructor(
    public readonly creatorId: string,
  ) {}
}
