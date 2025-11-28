/**
 * GrabJob Repository Interface (Port)
 * 
 * DDD: Domain interface for GrabJob persistence
 * - Infrastructure layer implements this
 * - Allows dependency inversion
 * 
 * Reference: ADR-013 - Repository Pattern
 */

import { GrabJob } from '../entities/grab-job.entity';
import { GrabStatus } from '../value-objects/grab-status.vo';

// Injection token for DI container
export const GRAB_JOB_REPOSITORY = Symbol('GRAB_JOB_REPOSITORY');

export interface IGrabJobRepository {
  /**
   * Save grab job (create or update)
   */
  save(grabJob: GrabJob): Promise<void>;

  /**
   * Find grab job by ID
   */
  findById(id: string): Promise<GrabJob | null>;

  /**
   * Find grab jobs by status
   */
  findByStatus(status: GrabStatus, limit?: number): Promise<GrabJob[]>;

  /**
   * Find grab jobs by creator
   */
  findByCreator(userId: string, limit?: number, offset?: number): Promise<GrabJob[]>;

  /**
   * Find pending jobs for processing
   */
  findPendingJobs(limit?: number): Promise<GrabJob[]>;

  /**
   * Check if URL already grabbed
   */
  existsByUrl(sourceUrl: string): Promise<boolean>;

  /**
   * Delete grab job
   */
  delete(id: string): Promise<void>;

  /**
   * Count jobs by status
   */
  countByStatus(status: GrabStatus): Promise<number>;

  /**
   * Find grab jobs by user ID (alias for findByCreator)
   */
  findByUserId(userId: string, limit?: number, offset?: number): Promise<GrabJob[]>;

  /**
   * Count jobs by user ID
   */
  countByUserId(userId: string): Promise<number>;

  /**
   * Find grab jobs by video ID
   * Used for cleanup when deleting videos
   */
  findByVideoId(videoId: string): Promise<GrabJob[]>;
}
