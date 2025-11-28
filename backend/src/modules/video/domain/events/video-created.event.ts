/**
 * Video Created Event
 * 
 * DDD: Domain event emitted when video is created
 * - Immutable
 * - Past tense naming
 * - Carries relevant data
 * 
 * Reference: INDEX.md Section 4 - Domain Events
 */

import { IDomainEvent } from '@shared/domain/domain-event.interface';

export class VideoCreatedEvent implements IDomainEvent {
  public readonly occurredAt: Date;

  constructor(
    public readonly videoId: string,
    public readonly title: string,
    public readonly uploadedBy: string,
    occurredAt?: Date,
  ) {
    this.occurredAt = occurredAt || new Date();
  }
}
