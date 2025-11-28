/**
 * Get User By ID Query
 * 
 * CQRS: Read-only query
 * - No domain entities
 * - Direct database access
 * - Returns DTO
 * 
 * Reference: ADR-011 - CQRS, Read Side
 */

export class GetUserByIdQuery {
  constructor(public readonly userId: string) {}
}
