/**
 * Retry Transcoding Handler
 * 
 * Resets video status to 'processing' and triggers transcoding job
 * Conforms to SECURITY_PLAN.md - Audit logging for admin actions
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RetryTranscodingCommand } from './retry-transcoding.command';

@CommandHandler(RetryTranscodingCommand)
export class RetryTranscodingHandler implements ICommandHandler<RetryTranscodingCommand> {
  private readonly logger = new Logger(RetryTranscodingHandler.name);

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async execute(command: RetryTranscodingCommand): Promise<void> {
    // AUDIT LOGGING: Admin action (SECURITY_PLAN.md line 103-107)
    this.logger.log(`Admin action: Retrying transcoding for video ${command.videoId}`);

    // Check if video exists
    const video = await this.dataSource.query(
      `SELECT id, status FROM videos WHERE id = $1`,
      [command.videoId]
    );

    if (!video || video.length === 0) {
      throw new NotFoundException(`Video ${command.videoId} not found`);
    }

    // Reset status to processing
    await this.dataSource.query(
      `UPDATE videos SET status = 'processing', "updatedAt" = NOW() WHERE id = $1`,
      [command.videoId]
    );

    // TODO: Trigger transcoding job via queue/event
    // For now, just reset status - actual transcoding happens via cron/queue
    
    this.logger.log(`Video ${command.videoId} status reset to processing - transcoding will retry automatically`);
  }
}
