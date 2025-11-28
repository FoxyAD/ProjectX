/**
 * Get Recent Activity Query
 * 
 * Retrieves recent admin-relevant activity from across the system
 */

export class GetRecentActivityQuery {
  constructor(
    public readonly limit: number = 20,
  ) {}
}
