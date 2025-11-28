/**
 * Get Reports Query
 * 
 * Application: CQRS Query for retrieving user reports
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 */

export class GetReportsQuery {
  constructor(
    public readonly status: string = 'pending',
    public readonly limit: number = 50,
    public readonly offset: number = 0,
  ) {}
}
