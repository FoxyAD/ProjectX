/**
 * Grabber Processor
 * 
 * Infrastructure: BullMQ worker for automatic video processing
 * - Picks up pending grab jobs
 * - Downloads videos using yt-dlp
 * - Uploads to storage
 * - Creates Video entity
 * - Updates job status
 * 
 * Reference: ADR-010 - Background Jobs with BullMQ
 */

import { Processor, WorkerHost, InjectQueue } from '@nestjs/bullmq';
import { Logger, Inject } from '@nestjs/common';
import { Job, Queue } from 'bullmq';
import { QueryBus, CommandBus } from '@nestjs/cqrs';
import { VideoExtractorService } from '../../application/services/video-extractor.service';
import { IGrabJobRepository, GRAB_JOB_REPOSITORY } from '../../domain/repositories/grab-job.repository.interface';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../video/domain/repositories/video.repository.interface';
import { Video } from '../../../video/domain/entities/video.entity';
import { CheckDuplicateQuery } from '../../../video/application/queries/check-duplicate/check-duplicate.query';
import { DetectIntroOutroCommand } from '../../../video/application/commands/detect-intro-outro/detect-intro-outro.command';
import { AttachCategoriesCommand } from '../../../video/application/commands/attach-categories/attach-categories.command';
import { CreateTranscodeJobCommand } from '../../../transcoder/application/commands/create-transcode-job/create-transcode-job.command';

@Processor('grab-jobs', {
  concurrency: 2, // Process 2 jobs at a time
})
export class GrabberProcessor extends WorkerHost {
  private readonly logger = new Logger(GrabberProcessor.name);

  constructor(
    private readonly videoExtractor: VideoExtractorService,
    @Inject(GRAB_JOB_REPOSITORY)
    private readonly grabJobRepository: IGrabJobRepository,
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    @InjectQueue('grab-jobs')
    private readonly grabQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<{ jobId: string }>): Promise<void> {
    const { jobId } = job.data;
    this.logger.log(`Processing grab job: ${jobId}`);

    try {
      // 1. Load grab job
      const grabJob = await this.grabJobRepository.findById(jobId);
      if (!grabJob) {
        throw new Error(`Grab job ${jobId} not found`);
      }

      // 2. Start download
      grabJob.startDownload();
      await this.grabJobRepository.save(grabJob);
      this.logger.log(`Download started for: ${grabJob.sourceUrl.value}`);

      // 3. Download and upload video
      const result = await this.videoExtractor.downloadAndUpload(
        grabJob.sourceUrl.value,
        jobId,
      );

      // 4. Mark download complete
      grabJob.downloadComplete(
        result.storagePath,
        result.metadata.title,
        result.metadata.duration,
      );
      await this.grabJobRepository.save(grabJob);
      this.logger.log(`Download completed: ${result.publicUrl}`);

      // 4.5. Check for duplicates
      try {
        const duplicateCheck = await this.queryBus.execute(
          new CheckDuplicateQuery(result.storagePath),
        );
        
        if (duplicateCheck.isDuplicate) {
          this.logger.warn(`Duplicate video detected! Existing video ID: ${duplicateCheck.existingVideoId}`);
          // Mark job as failed with duplicate message
          grabJob.markAsFailed(`Duplicate video detected (existing video: ${duplicateCheck.existingVideoId})`);
          await this.grabJobRepository.save(grabJob);
          throw new Error(`Duplicate video detected`);
        }
        
        this.logger.log(`No duplicates found. Hash: ${duplicateCheck.hash.substring(0, 16)}...`);
        
        // Store hash for later reference
        // Will be saved with video entity
        (result as any).videoHash = duplicateCheck.hash;
      } catch (error) {
        if ((error as Error).message.includes('Duplicate')) {
          throw error; // Re-throw duplicate errors
        }
        this.logger.warn(`Duplicate check failed, continuing anyway:`, error);
        // Continue with video creation even if duplicate check fails
      }

      // 5. Create Video entity (keep in 'processing' status, will be marked 'ready' after transcoding)
      const video = Video.create(
        result.metadata.title,
        '', // description (empty for now, can be extracted later)
        grabJob.createdBy,
      );

      // Store original duration (will be updated after transcoding with trimmed duration)
      // Video remains in 'processing' status until transcoding completes
      // TranscoderProcessor will call markAsReady() with HLS URL

      await this.videoRepository.save(video);
      this.logger.log(`Video created: ${video.id.value} (status: processing, will be marked ready after transcode)`);

      // 5.3. Attach detected categories to video
      if (result.detectedCategories && result.detectedCategories.length > 0) {
        try {
          this.logger.log(`Attaching ${result.detectedCategories.length} detected categories to video ${video.id.value}`);
          await this.commandBus.execute(
            new AttachCategoriesCommand(video.id.value, result.detectedCategories)
          );
          this.logger.log(`✅ Categories attached: ${result.detectedCategories.join(', ')}`);
        } catch (categoryError) {
          this.logger.warn(`Failed to attach categories for ${video.id.value}:`, categoryError);
          // Don't fail the entire job if category attachment fails
        }
      }

      // 5.5. Update video with hash if available
      if ((result as any).videoHash) {
        try {
          await this.videoRepository.updateVideoHash(video.id, (result as any).videoHash);
          this.logger.log(`Video hash saved: ${(result as any).videoHash.substring(0, 16)}...`);
        } catch (hashError) {
          this.logger.warn(`Failed to save video hash:`, hashError);
        }
      }
      this.logger.log(`Video created: ${video.id.value}`);

      // 6. Mark grab job as completed
      grabJob.markAsCompleted(video.id.value);
      await this.grabJobRepository.save(grabJob);

      // 7. AUTO-DETECT INTRO/OUTRO
      // Reference: User requirement - auto detect intro/outro after grab
      // Pass storage path so detection can work before transcoding
      try {
        this.logger.log(`Auto-detecting intro/outro for video: ${video.id.value}`);
        
        // CRITICAL FIX: Normalize path correctly (remove ./ prefix)
        const basePath = process.env.STORAGE_LOCAL_PATH || './storage';
        let normalizedBasePath = basePath;
        if (normalizedBasePath.startsWith('./')) {
          normalizedBasePath = normalizedBasePath.substring(2);
        }
        const absolutePath = normalizedBasePath.startsWith('/') ? normalizedBasePath : `/app/${normalizedBasePath}`;
        const fullVideoPath = `${absolutePath}/${result.storagePath}`;
        
        this.logger.log(`🔍 Intro/outro detection path: ${fullVideoPath}`);
        
        await this.commandBus.execute(
          new DetectIntroOutroCommand(video.id.value, fullVideoPath)
        );
        this.logger.log(`✅ Intro/outro detection completed for: ${video.id.value}`);
      } catch (detectionError) {
        // Don't fail the entire job if detection fails
        this.logger.warn(`Intro/outro detection failed for ${video.id.value}, continuing:`, detectionError);
      }

      // 8. AUTO-TRIGGER TRANSCODING
      // After grabbing and intro/outro detection, automatically start transcoding
      try {
        this.logger.log(`Auto-triggering transcoding for video: ${video.id.value}`);
        
        // Output directory for HLS files (will be uploaded to transcoded/{videoId})
        // FFmpeg uses this as temp path, then uploads to storage without "storage/" prefix
        const outputDir = `./transcoded/${video.id.value}`;
        
        await this.commandBus.execute(
          new CreateTranscodeJobCommand(
            video.id.value,
            result.storagePath, // Source video path: originals/{videoId}/{filename}
            outputDir, // Output directory for HLS
          )
        );
        this.logger.log(`✅ Transcoding job created for: ${video.id.value}`);
      } catch (transcodeError) {
        // Don't fail the entire job if transcode trigger fails
        this.logger.warn(`Transcode trigger failed for ${video.id.value}, continuing:`, transcodeError);
      }

      this.logger.log(`✅ Grab job completed successfully: ${jobId}`);
    } catch (error) {
      this.logger.error(`❌ Grab job failed: ${jobId}`, (error as Error).stack);

      // Update job status and handle retry
      try {
        const grabJob = await this.grabJobRepository.findById(jobId);
        if (grabJob) {
          grabJob.markAsFailed((error as Error).message);
          await this.grabJobRepository.save(grabJob);
          
          // If can retry, reset to PENDING and requeue
          if (grabJob.canRetry()) {
            this.logger.log(`🔄 Job can retry (attempt ${grabJob.attempts}/${grabJob.maxAttempts}), resetting status...`);
            grabJob.retry(); // Reset status to PENDING
            await this.grabJobRepository.save(grabJob);
            
            // Requeue with exponential backoff
            const delay = Math.min(1000 * Math.pow(2, grabJob.attempts - 1), 60000); // Max 60s
            await this.grabQueue.add('process-grab', { jobId }, { delay });
            this.logger.log(`✅ Job requeued for retry with ${delay}ms delay`);
          } else {
            this.logger.warn(`⚠️ Job cannot retry (max attempts reached or wrong status)`);
          }
        }
      } catch (updateError) {
        this.logger.error(`Failed to update job status: ${updateError}`);
      }

      throw error; // Re-throw for BullMQ error tracking
    }
  }
}
