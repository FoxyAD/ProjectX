/**
 * Get Creator Analytics Query
 * 
 * Application: CQRS Query for retrieving creator analytics data
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 */

export class GetCreatorAnalyticsQuery {
  constructor(public readonly userId: string) {}
}
