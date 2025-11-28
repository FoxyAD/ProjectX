/**
 * Grab Job DTO (Data Transfer Object)
 * 
 * CQRS: Read model for grab job queries
 * - Simple data structure (no domain logic)
 * - For API responses
 * 
 * Reference: ADR-011 - CQRS Read Side DTOs
 */

export class GrabJobDto {
  id!: string;
  sourceUrl!: string;
  status!: string;
  videoId?: string;
  source!: string;
  title?: string;
  duration?: number;
  downloadedPath?: string;
  errorMessage?: string;
  attempts!: number;
  maxAttempts!: number;
  createdBy!: string;
  createdAt!: Date;
  updatedAt!: Date;
  completedAt?: Date;
}
