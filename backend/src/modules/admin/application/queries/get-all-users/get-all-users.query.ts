/**
 * Get All Users Query
 * 
 * CQRS Query for listing all users (Admin only)
 */

export class GetAllUsersQuery {
  constructor(
    public readonly limit: number = 50,
    public readonly offset: number = 0,
  ) {}
}
