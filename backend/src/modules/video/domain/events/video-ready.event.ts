/**
 * Video Ready Event
 * 
 * DDD: Domain event emitted when video processing is complete
 * - Video is ready for playback
 * - Includes HLS URL for streaming
 * 
 * Reference: INDEX.md Section 1 - markAsReady() business logic
 */

import { IDomainEvent } from '@shared/domain/domain-event.interface';

export class VideoReadyEvent implements IDomainEvent {
  public readonly occurredAt: Date;

  constructor(
    public readonly videoId: string,
    public readonly hlsUrl: string,
    occurredAt?: Date,
  ) {
    this.occurredAt = occurredAt || new Date();
  }
}
