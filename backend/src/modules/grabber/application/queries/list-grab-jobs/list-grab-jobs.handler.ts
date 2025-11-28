/**
 * List Grab Jobs Handler
 * 
 * CQRS Query Handler - Lists grab jobs for a user
 * Reference: CODING_STANDARDS.md - CQRS Pattern, Error Handling
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { ListGrabJobsQuery } from './list-grab-jobs.query';
import { IGrabJobRepository, GRAB_JOB_REPOSITORY } from '../../../domain/repositories/grab-job.repository.interface';

interface GrabJobDto {
  id: string;
  sourceUrl: string;
  status: string;
  source: string;
  title?: string;
  duration?: number;
  videoId?: string;
  errorMessage?: string;
  attempts: number;
  maxAttempts: number;
  progress?: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

interface ListGrabJobsResult {
  jobs: GrabJobDto[];
  total: number;
  limit: number;
  offset: number;
}

@QueryHandler(ListGrabJobsQuery)
export class ListGrabJobsHandler implements IQueryHandler<ListGrabJobsQuery> {
  private readonly logger = new Logger(ListGrabJobsHandler.name);

  constructor(
    @Inject(GRAB_JOB_REPOSITORY)
    private readonly grabJobRepository: IGrabJobRepository,
  ) {}

  async execute(query: ListGrabJobsQuery): Promise<ListGrabJobsResult> {
    const { userId, limit, offset } = query;

    try {
      this.logger.log(`Listing grab jobs for user: ${userId}, limit: ${limit}, offset: ${offset}`);

      // Get jobs for user
      const jobs = await this.grabJobRepository.findByUserId(userId, limit, offset);
      const total = await this.grabJobRepository.countByUserId(userId);

      // Map to DTOs
      const jobDtos: GrabJobDto[] = jobs.map(job => ({
        id: job.id.value,
        sourceUrl: job.sourceUrl.value,
        status: job.status.value,
        source: job.source,
        title: job.title,
        duration: job.duration,
        videoId: job.videoId,
        errorMessage: job.errorMessage,
        attempts: job.attempts,
        maxAttempts: job.maxAttempts,
        // Calculate progress based on status
        progress: this.calculateProgress(job.status.value),
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        completedAt: job.completedAt,
      }));

      return {
        jobs: jobDtos,
        total,
        limit,
        offset,
      };
    } catch (error) {
      this.logger.error(`Failed to list grab jobs for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Calculate progress percentage based on status
   */
  private calculateProgress(status: string): number {
    switch (status) {
      case 'pending':
        return 0;
      case 'downloading':
        return 50; // Could be enhanced with real download progress
      case 'processing':
        return 75;
      case 'completed':
        return 100;
      case 'failed':
        return 0;
      default:
        return 0;
    }
  }
}
