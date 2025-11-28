/**
 * Get All Comments Query
 * 
 * Application: CQRS Query for admin to get all comments with user and video details
 * 
 * Security: ADMIN role required (SECURITY_PLAN.md)
 */

export class GetAllCommentsQuery {
  constructor(
    public readonly limit: number = 100,
    public readonly offset: number = 0,
    public readonly status?: 'all' | 'pending' | 'approved',
  ) {}
}
