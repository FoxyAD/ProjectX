/**
 * NSFW Detection Controller
 * 
 * Admin-only endpoints for NSFW detection
 */

import { Controller, Post, Param, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CommandBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { DetectNSFWCommand } from '../../../application/commands/detect-nsfw/detect-nsfw.command';

@ApiTags('nsfw')
@Controller('videos')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NSFWController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post(':id/detect-nsfw')
  @ApiOperation({ summary: 'Trigger NSFW detection for a video (Authenticated users)' })
  async detectNSFW(@Param('id') videoId: string) {
    try {
      const command = new DetectNSFWCommand(videoId);
      await this.commandBus.execute(command);

      return {
        message: 'NSFW detection started',
        videoId,
      };
    } catch (error: any) {
      throw new HttpException(
        'Failed to start NSFW detection',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
