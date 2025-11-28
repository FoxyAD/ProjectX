/**
 * List Grab Jobs Query
 * 
 * CQRS Query to list grab jobs with pagination
 * Reference: CODING_STANDARDS.md - CQRS Pattern
 */

export class ListGrabJobsQuery {
  constructor(
    public readonly userId: string,
    public readonly limit: number = 20,
    public readonly offset: number = 0,
  ) {}
}
