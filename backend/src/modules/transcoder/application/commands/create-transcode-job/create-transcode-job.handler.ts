/**
 * Create Transcode Job Command Handler
 * 
 * CQRS: Handles transcode job creation
 * - Creates domain entity
 * - Persists to database
 * - Adds to BullMQ queue
 * 
 * Reference: ADR-011 - CQRS Command Handler
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CreateTranscodeJobCommand } from './create-transcode-job.command';
import { ITranscodeJobRepository, TRANSCODE_JOB_REPOSITORY } from '../../../domain/repositories/transcode-job.repository.interface';
import { TranscodeJob } from '../../../domain/entities/transcode-job.entity';
import { VideoQuality } from '../../../domain/value-objects/video-quality.vo';

@CommandHandler(CreateTranscodeJobCommand)
export class CreateTranscodeJobHandler
  implements ICommandHandler<CreateTranscodeJobCommand, string>
{
  constructor(
    @Inject(TRANSCODE_JOB_REPOSITORY)
    private readonly transcodeJobRepository: ITranscodeJobRepository,
    @InjectQueue('transcode-jobs')
    private readonly transcodeQueue: Queue,
  ) {}

  async execute(command: CreateTranscodeJobCommand): Promise<string> {
    // Create transcode job with all quality presets
    const qualities = VideoQuality.getAllQualities();
    
    const transcodeJob = TranscodeJob.create(
      command.videoId,
      command.sourceVideoPath,
      qualities,
      command.outputDirectory,
    );

    // Persist
    await this.transcodeJobRepository.save(transcodeJob);

    // Add job to queue for auto processing
    await this.transcodeQueue.add('transcode-video', {
      jobId: transcodeJob.id.value,
    }, {
      attempts: 2, // Retry up to 2 times (transcoding is expensive)
      backoff: {
        type: 'exponential',
        delay: 10000, // Start with 10 seconds
      },
    });

    return transcodeJob.id.value;
  }
}
