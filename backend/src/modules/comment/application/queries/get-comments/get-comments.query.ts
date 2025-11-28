/**
 * Get Comments Query
 * 
 * CQRS Read Operation: Get comments for video
 */

export class GetCommentsQuery {
  constructor(
    public readonly videoId: string,
    public readonly limit: number = 50,
    public readonly offset: number = 0,
  ) {}
}
