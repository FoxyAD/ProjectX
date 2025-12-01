/**
 * Run Auto Grabber Handler
 * 
 * CQRS Command Handler - Runs auto-crawler
 * 1. Crawls category page
 * 2. Checks for duplicates
 * 3. Creates grab jobs for new videos
 * 4. Auto-assigns categories
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { RunAutoGrabberCommand } from './run-auto-grabber.command';
import { SiteCrawlerService } from '../../services/site-crawler.service';
import { ICrawlerConfigRepository, CRAWLER_CONFIG_REPOSITORY } from '../../../domain/repositories/crawler-config.repository.interface';
import { IGrabJobRepository, GRAB_JOB_REPOSITORY } from '../../../domain/repositories/grab-job.repository.interface';
import { GrabJob } from '../../../domain/entities/grab-job.entity';

@CommandHandler(RunAutoGrabberCommand)
export class RunAutoGrabberHandler implements ICommandHandler<RunAutoGrabberCommand> {
  private readonly logger = new Logger(RunAutoGrabberHandler.name);

  constructor(
    @Inject(CRAWLER_CONFIG_REPOSITORY)
    private readonly configRepository: ICrawlerConfigRepository,
    @Inject(GRAB_JOB_REPOSITORY)
    private readonly grabJobRepository: IGrabJobRepository,
    private readonly siteCrawler: SiteCrawlerService,
    @InjectQueue('grab-jobs')
    private readonly grabQueue: Queue,
  ) {}

  async execute(command: RunAutoGrabberCommand): Promise<void> {
    const { configId } = command;

    try {
      this.logger.log(`🤖 Running auto-grabber for config: ${configId}`);

      // 1. Load crawler config
      const config = await this.configRepository.findById(configId);
      if (!config) {
        throw new Error(`Crawler config not found: ${configId}`);
      }

      if (config.status !== 'active') {
        this.logger.warn(`Config ${configId} is not active, skipping`);
        return;
      }

      // 2. Crawl category page
      this.logger.log(`Crawling ${config.site}: ${config.categoryUrl}`);
      const crawledVideos = await this.siteCrawler.crawlCategory(
        config.site,
        config.categoryUrl,
        config.maxVideosPerRun,
      );

      this.logger.log(`Found ${crawledVideos.length} videos on ${config.site}`);

      // 3. Filter out duplicates and create grab jobs
      let newVideosCount = 0;
      // Use a fixed system UUID for auto-grabbed videos (this is a valid UUID v4)
      const SYSTEM_USER_ID = '00000000-0000-0000-0000-000000000000';

      for (const video of crawledVideos) {
        try {
          // Check if URL already exists
          const urlExists = await this.grabJobRepository.existsByUrl(video.url);
          if (urlExists) {
            this.logger.debug(`Skipping duplicate URL: ${video.url}`);
            continue;
          }

          // Create grab job
          const grabJob = GrabJob.create(video.url, SYSTEM_USER_ID);

          // Save to DB
          await this.grabJobRepository.save(grabJob);

          // Add to queue for processing
          await this.grabQueue.add('process-grab', { jobId: grabJob.id.value });

          newVideosCount++;
          this.logger.log(`✅ Queued: ${video.title} (${video.url})`);

        } catch (error) {
          this.logger.error(`Failed to create grab job for ${video.url}:`, error);
          // Continue with next video
        }
      }

      // 4. Update config stats
      config.markAsCrawled(newVideosCount);
      await this.configRepository.save(config);

      this.logger.log(`🎉 Auto-grabber completed: ${newVideosCount}/${crawledVideos.length} new videos queued`);

    } catch (error) {
      this.logger.error(`Auto-grabber failed for ${configId}:`, error);
      throw error;
    }
  }
}
