/**
 * Create Grab Job Command Handler
 * 
 * CQRS: Handles grab job creation
 * - Creates domain entity
 * - Checks for duplicates
 * - Persists to database
 * - Returns job ID
 * 
 * Reference: ADR-011 - CQRS Command Handler
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, ConflictException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CreateGrabJobCommand } from './create-grab-job.command';
import { IGrabJobRepository, GRAB_JOB_REPOSITORY } from '../../../domain/repositories/grab-job.repository.interface';
import { GrabJob } from '../../../domain/entities/grab-job.entity';

@CommandHandler(CreateGrabJobCommand)
export class CreateGrabJobHandler
  implements ICommandHandler<CreateGrabJobCommand, string>
{
  constructor(
    @Inject(GRAB_JOB_REPOSITORY)
    private readonly grabJobRepository: IGrabJobRepository,
    @InjectQueue('grab-jobs')
    private readonly grabQueue: Queue,
  ) {}

  async execute(command: CreateGrabJobCommand): Promise<string> {
    // Check if URL already grabbed
    const exists = await this.grabJobRepository.existsByUrl(command.sourceUrl);
    if (exists) {
      throw new ConflictException('This video URL has already been grabbed');
    }

    // Create grab job using domain factory
    const grabJob = GrabJob.create(command.sourceUrl, command.createdBy);

    // Persist (events will be published by repository)
    await this.grabJobRepository.save(grabJob);

    // Add job to queue for auto processing
    await this.grabQueue.add('process-video', {
      jobId: grabJob.id.value,
    }, {
      attempts: 3, // Retry up to 3 times
      backoff: {
        type: 'exponential',
        delay: 5000, // Start with 5 seconds
      },
    });

    return grabJob.id.value;
  }
}
