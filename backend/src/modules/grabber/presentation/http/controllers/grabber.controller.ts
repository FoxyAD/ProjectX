/**
 * Grabber Controller
 * 
 * Presentation Layer: HTTP endpoints for grab job operations
 * - POST /grab-jobs - Create grab job
 * - GET /grab-jobs/:id - Get grab job status
 * - GET /grab-jobs - List grab jobs
 * 
 * Reference: INDEX.md Section 6 - Controllers (thin layer, delegates to CQRS)
 */

import { Controller, Post, Get, Body, Param, Query, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CreateGrabJobDto } from '../dto/create-grab-job.dto';
import { CreateGrabJobCommand } from '../../../application/commands/create-grab-job/create-grab-job.command';
import { RetryGrabJobCommand } from '../../../application/commands/retry-grab-job/retry-grab-job.command';
import { GetGrabJobQuery } from '../../../application/queries/get-grab-job/get-grab-job.query';
import { ListGrabJobsQuery } from '../../../application/queries/list-grab-jobs/list-grab-jobs.query';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';

@ApiTags('grabber')
@Controller('grab-jobs')
export class GrabberController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 grabs per minute
  @ApiOperation({ summary: 'Create a new grab job' })
  @ApiResponse({ status: 201, description: 'Grab job created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid URL or unsupported source' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 409, description: 'Video already grabbed' })
  async createGrabJob(
    @Body() dto: CreateGrabJobDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    try {
      const command = new CreateGrabJobCommand(dto.sourceUrl, user.userId);
      const jobId = await this.commandBus.execute(command);

      return {
        id: jobId,
        message: 'Grab job created successfully',
      };
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Failed to create grab job',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get grab job by ID' })
  @ApiResponse({ status: 200, description: 'Grab job found' })
  @ApiResponse({ status: 404, description: 'Grab job not found' })
  async getGrabJob(@Param('id') id: string) {
    try {
      const query = new GetGrabJobQuery(id);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        error.message || 'Grab job not found',
        error.status || HttpStatus.NOT_FOUND,
      );
    }
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List grab jobs' })
  @ApiResponse({ status: 200, description: 'List of grab jobs' })
  async listGrabJobs(
    @Query('limit') limit: string = '20',
    @Query('offset') offset: string = '0',
    @CurrentUser() user: CurrentUserData,
  ) {
    const query = new ListGrabJobsQuery(
      user.userId,
      parseInt(limit, 10) || 20,
      parseInt(offset, 10) || 0,
    );
    return this.queryBus.execute(query);
  }

  @Post(':id/retry')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Retry failed grab job' })
  @ApiResponse({ status: 200, description: 'Job queued for retry' })
  @ApiResponse({ status: 400, description: 'Cannot retry (not failed or max attempts reached)' })
  @ApiResponse({ status: 403, description: 'Not authorized to retry this job' })
  @ApiResponse({ status: 404, description: 'Job not found' })
  async retryGrabJob(
    @Param('id') jobId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    const command = new RetryGrabJobCommand(jobId, user.userId);
    await this.commandBus.execute(command);

    return {
      message: 'Grab job queued for retry',
      jobId,
    };
  }
}
