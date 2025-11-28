/**
 * Get All Videos Query
 * 
 * Application: CQRS Query for admin to get all videos
 */

export class GetAllVideosQuery {
  constructor(
    public readonly limit: number = 50,
    public readonly offset: number = 0,
    public readonly status?: string, // Optional: 'processing', 'ready', 'failed'
  ) {}
}
