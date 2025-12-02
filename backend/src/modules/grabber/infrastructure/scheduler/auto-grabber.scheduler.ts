/**
 * Auto Grabber Scheduler
 * 
 * Cron service that runs auto-grabber periodically
 * - Checks for active crawler configs
 * - Triggers grab jobs based on schedule
 */

import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CommandBus } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { ICrawlerConfigRepository, CRAWLER_CONFIG_REPOSITORY } from '../../domain/repositories/crawler-config.repository.interface';
import { RunAutoGrabberCommand } from '../../application/commands/run-auto-grabber/run-auto-grabber.command';

@Injectable()
export class AutoGrabberScheduler {
  private readonly logger = new Logger(AutoGrabberScheduler.name);

  constructor(
    @Inject(CRAWLER_CONFIG_REPOSITORY)
    private readonly configRepository: ICrawlerConfigRepository,
    private readonly commandBus: CommandBus,
  ) {}

  /**
   * Run every hour to check which configs need to be executed
   */
  @Cron(CronExpression.EVERY_HOUR)
  async checkAndRunCrawlers() {
    this.logger.log('🕐 Checking for crawler configs to run...');

    try {
      // Get all active configs
      const activeConfigs = await this.configRepository.findActiveConfigs();

      if (activeConfigs.length === 0) {
        this.logger.log('No active crawler configs found');
        return;
      }

      this.logger.log(`Found ${activeConfigs.length} active crawler config(s)`);

      const now = new Date();

      for (const config of activeConfigs) {
        // Check if it's time to run this config
        if (!config.nextCrawlAt || config.nextCrawlAt <= now) {
          this.logger.log(`🚀 Triggering crawler: ${config.id} (${config.site} - ${config.categoryUrl})`);

          // Calculate next run time BEFORE starting (prevents re-triggering)
          const nextRun = this.calculateNextRun(config.cronSchedule);
          config.setNextCrawl(nextRun);
          await this.configRepository.save(config);

          // Execute auto-grabber in background (non-blocking)
          // This prevents the scheduler from blocking the event loop
          this.commandBus.execute(new RunAutoGrabberCommand(config.id))
            .then(() => {
              this.logger.log(`✅ Crawler ${config.id} completed. Next run: ${nextRun.toISOString()}`);
            })
            .catch((error) => {
              this.logger.error(`Failed to run crawler ${config.id}:`, error);
            });

          this.logger.log(`📤 Crawler ${config.id} started in background`);

        } else {
          this.logger.debug(`Skipping ${config.id} - next run at ${config.nextCrawlAt.toISOString()}`);
        }
      }

    } catch (error) {
      this.logger.error('Failed to check crawler configs:', error);
    }
  }

  /**
   * Calculate next run time based on cron expression
   * Simplified: just add hours based on schedule
   */
  private calculateNextRun(cronSchedule: string): Date {
    const next = new Date();

    // Parse simple cron expressions
    // Format: "0 */X * * *" = every X hours
    const match = cronSchedule.match(/\*\/(\d+)/);
    const hours = match ? parseInt(match[1], 10) : 6; // Default 6 hours

    next.setHours(next.getHours() + hours);
    return next;
  }
}
