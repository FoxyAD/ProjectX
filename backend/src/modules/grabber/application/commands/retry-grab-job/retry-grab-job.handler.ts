/**
 * Retry Grab Job Handler
 * 
 * CQRS Command Handler - Retries a failed grab job
 * Reference: CODING_STANDARDS.md - CQRS Pattern, Error Handling
 * Reference: SECURITY_PLAN.md - Authorization checks
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { RetryGrabJobCommand } from './retry-grab-job.command';
import { IGrabJobRepository, GRAB_JOB_REPOSITORY } from '../../../domain/repositories/grab-job.repository.interface';

@CommandHandler(RetryGrabJobCommand)
export class RetryGrabJobHandler implements ICommandHandler<RetryGrabJobCommand> {
  private readonly logger = new Logger(RetryGrabJobHandler.name);

  constructor(
    @Inject(GRAB_JOB_REPOSITORY)
    private readonly grabJobRepository: IGrabJobRepository,
    @InjectQueue('grab-jobs')
    private readonly grabQueue: Queue,
  ) {}

  async execute(command: RetryGrabJobCommand): Promise<void> {
    const { jobId, userId } = command;

    try {
      this.logger.log(`Retrying grab job: ${jobId} for user: ${userId}`);

      // 1. Find grab job
      const grabJob = await this.grabJobRepository.findById(jobId);
      if (!grabJob) {
        throw new NotFoundException(`Grab job not found: ${jobId}`);
      }

      // 2. Authorization check - user must own the job
      // Reference: SECURITY_PLAN.md - User must own their resources
      if (grabJob.createdBy !== userId) {
        throw new ForbiddenException('You do not have permission to retry this job');
      }

      // 3. Check if can retry
      if (!grabJob.canRetry()) {
        throw new BadRequestException(
          `Cannot retry job: ${grabJob.status.value === 'failed' 
            ? `max attempts (${grabJob.maxAttempts}) reached` 
            : 'job is not in failed state'}`
        );
      }

      // 4. Retry the job (updates status to pending)
      grabJob.retry();
      await this.grabJobRepository.save(grabJob);

      // 5. Add job back to queue for processing
      await this.grabQueue.add('process-grab', { jobId });

      this.logger.log(`✅ Grab job ${jobId} queued for retry (attempt ${grabJob.attempts + 1}/${grabJob.maxAttempts})`);
    } catch (error) {
      this.logger.error(`Failed to retry grab job ${jobId}:`, error);
      throw error;
    }
  }
}
