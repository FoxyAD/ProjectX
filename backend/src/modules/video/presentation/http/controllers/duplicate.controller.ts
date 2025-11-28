/**
 * Duplicate Detection Controller
 * 
 * Admin endpoints for duplicate detection
 */

import { Controller, Post, Body, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CheckDuplicateQuery } from '../../../application/queries/check-duplicate/check-duplicate.query';

class CheckDuplicateDto {
  videoPath: string;
}

@ApiTags('duplicates')
@Controller('videos')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Throttle({ default: { limit: 100, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class DuplicateController {
  constructor(private readonly queryBus: QueryBus) {}

  @Post('check-duplicate')
  @ApiOperation({ summary: 'Check if a video is a duplicate (Authenticated users)' })
  async checkDuplicate(@Body() dto: CheckDuplicateDto) {
    try {
      const query = new CheckDuplicateQuery(dto.videoPath);
      const result = await this.queryBus.execute(query);

      return result;
    } catch (error: any) {
      throw new HttpException(
        'Failed to check for duplicates',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
