/**
 * Get Grab Job Query Handler
 * 
 * CQRS: Read-only handler for grab job retrieval
 * - Uses repository for read
 * - No domain logic
 * - Returns DTO
 * 
 * Reference: ADR-011 - CQRS Read Side
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { NotFoundException, Inject } from '@nestjs/common';
import { GetGrabJobQuery } from './get-grab-job.query';
import { GrabJobDto } from './grab-job.dto';
import { IGrabJobRepository, GRAB_JOB_REPOSITORY } from '../../../domain/repositories/grab-job.repository.interface';

@QueryHandler(GetGrabJobQuery)
export class GetGrabJobHandler
  implements IQueryHandler<GetGrabJobQuery, GrabJobDto>
{
  constructor(
    @Inject(GRAB_JOB_REPOSITORY)
    private readonly grabJobRepository: IGrabJobRepository,
  ) {}

  async execute(query: GetGrabJobQuery): Promise<GrabJobDto> {
    const grabJob = await this.grabJobRepository.findById(query.jobId);

    if (!grabJob) {
      throw new NotFoundException(`Grab job with ID ${query.jobId} not found`);
    }

    // Map domain entity to DTO
    const dto = new GrabJobDto();
    dto.id = grabJob.id.value;
    dto.sourceUrl = grabJob.sourceUrl.value;
    dto.status = grabJob.status.value;
    dto.videoId = grabJob.videoId;
    dto.source = grabJob.source;
    dto.title = grabJob.title;
    dto.duration = grabJob.duration;
    dto.downloadedPath = grabJob.downloadedPath;
    dto.errorMessage = grabJob.errorMessage;
    dto.attempts = grabJob.attempts;
    dto.maxAttempts = grabJob.maxAttempts;
    dto.createdBy = grabJob.createdBy;
    dto.createdAt = grabJob.createdAt;
    dto.updatedAt = grabJob.updatedAt;
    dto.completedAt = grabJob.completedAt;

    return dto;
  }
}
