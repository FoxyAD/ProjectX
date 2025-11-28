/**
 * User Registered Domain Event
 * 
 * DDD: Emitted when a new user registers
 * - Triggers: welcome email, analytics tracking
 * - Immutable (past tense)
 * 
 * Reference: ADR-012 - Event-Driven Architecture
 */

import { IDomainEvent } from '@shared/domain/domain-event.interface';

export class UserRegisteredEvent implements IDomainEvent {
  public readonly occurredAt: Date;

  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly role: string,
    occurredAt?: Date,
  ) {
    this.occurredAt = occurredAt || new Date();
  }
}
