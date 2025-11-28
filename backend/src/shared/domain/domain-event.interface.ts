/**
 * Domain Event Interface
 * 
 * DDD Pattern: Domain events represent something that happened in the domain.
 * - Immutable (occurred in the past)
 * - Named in past tense (UserRegistered, VideoUploaded)
 * - Carry data about what happened
 * 
 * Reference: ADR-012 - Event-Driven Architecture
 */

export interface IDomainEvent {
  readonly occurredAt: Date;
}
