/**
 * Get Grab Job Query
 * 
 * CQRS: Query for retrieving grab job by ID
 * Reference: ADR-011 - CQRS Queries
 */

export class GetGrabJobQuery {
  constructor(public readonly jobId: string) {}
}
