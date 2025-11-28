/**
 * TranscodeJob Repository Interface (Port)
 * 
 * DDD: Domain interface for TranscodeJob persistence
 * - Infrastructure layer implements this
 * - Allows dependency inversion
 * 
 * Reference: ADR-013 - Repository Pattern
 */

import { TranscodeJob } from '../entities/transcode-job.entity';
import { TranscodeStatus } from '../value-objects/transcode-status.vo';

// Injection token for DI container
export const TRANSCODE_JOB_REPOSITORY = Symbol('TRANSCODE_JOB_REPOSITORY');

export interface ITranscodeJobRepository {
  /**
   * Save transcode job (create or update)
   */
  save(transcodeJob: TranscodeJob): Promise<void>;

  /**
   * Find transcode job by ID
   */
  findById(id: string): Promise<TranscodeJob | null>;

  /**
   * Find transcode jobs by video ID
   */
  findByVideoId(videoId: string): Promise<TranscodeJob[]>;

  /**
   * Find transcode jobs by status
   */
  findByStatus(status: TranscodeStatus, limit?: number): Promise<TranscodeJob[]>;

  /**
   * Find pending jobs for processing
   */
  findPendingJobs(limit?: number): Promise<TranscodeJob[]>;

  /**
   * Delete transcode job
   */
  delete(id: string): Promise<void>;
}
