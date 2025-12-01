/**
 * Transcoder Processor
 * 
 * Infrastructure: BullMQ worker for automatic video transcoding
 * - Picks up pending transcode jobs
 * - Converts videos to HLS (multiple qualities)
 * - Generates thumbnails
 * - Updates Video entity with HLS URLs
 * 
 * Reference: ADR-006 - HLS for Video Streaming
 */

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, Inject } from '@nestjs/common';
import { Job } from 'bullmq';
import { CommandBus } from '@nestjs/cqrs';
import { FFmpegService } from '../../application/services/ffmpeg.service';
import { ITranscodeJobRepository, TRANSCODE_JOB_REPOSITORY } from '../../domain/repositories/transcode-job.repository.interface';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../video/domain/repositories/video.repository.interface';
import { VideoQuality } from '../../domain/value-objects/video-quality.vo';
import { VideoId } from '../../../video/domain/value-objects/video-id.vo';
import { DetectNSFWCommand } from '../../../video/application/commands/detect-nsfw/detect-nsfw.command';
import { DetectIntroOutroCommand } from '../../../video/application/commands/detect-intro-outro/detect-intro-outro.command';
import { VideoTrimmerService } from '../../../video/infrastructure/trimming/video-trimmer.service';
import * as fs from 'fs/promises';

@Processor('transcode-jobs', {
  concurrency: 1, // Process 1 job at a time (CPU intensive)
})
export class TranscoderProcessor extends WorkerHost {
  private readonly logger = new Logger(TranscoderProcessor.name);

  constructor(
    private readonly ffmpegService: FFmpegService,
    @Inject(TRANSCODE_JOB_REPOSITORY)
    private readonly transcodeJobRepository: ITranscodeJobRepository,
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
    private readonly commandBus: CommandBus,
    private readonly videoTrimmer: VideoTrimmerService,
  ) {
    super();
  }

  async process(job: Job<{ jobId: string }>): Promise<void> {
    const { jobId } = job.data;
    this.logger.log(`Processing transcode job: ${jobId}`);

    try {
      // 1. Load transcode job
      const transcodeJob = await this.transcodeJobRepository.findById(jobId);
      if (!transcodeJob) {
        throw new Error(`Transcode job ${jobId} not found`);
      }

      // 2. Start transcoding
      transcodeJob.startTranscoding();
      await this.transcodeJobRepository.save(transcodeJob);
      this.logger.log(`Transcoding started for video: ${transcodeJob.videoId}`);

      // 3. Load video to check for intro/outro data
      const videoId = VideoId.fromString(transcodeJob.videoId);
      let video = await this.videoRepository.findById(videoId);
      
      // Convert relative storage path to absolute filesystem path
      // NEW FLOW: Originals are ALWAYS local (saved by grabber, NOT uploaded to MinIO)
      // Expected format: "originals/{jobId}/{file}.mp4"
      const absoluteBasePath = '/app/storage';
      
      // Normalize source path: remove any leading ./ or ./storage/ prefix
      let normalizedSourcePath = transcodeJob.sourceVideoPath;
      if (normalizedSourcePath.startsWith('./storage/')) {
        normalizedSourcePath = normalizedSourcePath.substring('./storage/'.length);
      } else if (normalizedSourcePath.startsWith('storage/')) {
        normalizedSourcePath = normalizedSourcePath.substring('storage/'.length);
      } else if (normalizedSourcePath.startsWith('./')) {
        normalizedSourcePath = normalizedSourcePath.substring('./'.length);
      }
      
      const absoluteSourcePath = `${absoluteBasePath}/${normalizedSourcePath}`;
      let sourcePathForTranscode = absoluteSourcePath;
      
      this.logger.log(`🔧 Source path: ${absoluteSourcePath}`);
      
      // Verify file exists locally (it MUST exist - grabber saves it locally)
      try {
        await fs.access(absoluteSourcePath);
        const stats = await fs.stat(absoluteSourcePath);
        const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
        this.logger.log(`✅ Video found locally: ${absoluteSourcePath} (${sizeMB}MB)`);
      } catch (error) {
        throw new Error(`Source video NOT found locally: ${absoluteSourcePath}. Grabber should have saved it.`);
      }
      
      let trimmedDuration: number | null = null;
      
      // 3.5. Check if intro/outro already detected, if not - detect it
      try {
        // Only detect if NOT already detected (avoid duplicate detection)
        if (!video?.introOutroDetectedAt) {
          this.logger.log(`Detecting intro/outro for video ${transcodeJob.videoId} before transcoding...`);
          // IMPORTANT: Pass absolute source path so detection can work on uploaded videos
          await this.commandBus.execute(new DetectIntroOutroCommand(transcodeJob.videoId, absoluteSourcePath));
          
          // Reload video to get detection results
          video = await this.videoRepository.findById(videoId);
        } else {
          this.logger.log(`✅ Intro/outro already detected at ${video.introOutroDetectedAt.toISOString()}, skipping detection`);
        }
        
        // Trim if intro/outro detected
        if (video && (video.introEnd || video.outroStart)) {
          this.logger.log(`Trimming video: intro ends at ${video.introEnd}s, outro starts at ${video.outroStart}s`);
          
          const trimResult = await this.videoTrimmer.trimVideo(
            absoluteSourcePath,  // Use absolute path for FFmpeg
            video.introEnd,
            video.outroStart,
          );
          
          sourcePathForTranscode = trimResult.trimmedPath;
          trimmedDuration = trimResult.newDuration;
          
          this.logger.log(`✂️ Video trimmed! New duration: ${trimmedDuration}s (removed ${(trimResult.bytesRemoved / 1024 / 1024).toFixed(2)}MB)`);
        }
      } catch (detectionError) {
        this.logger.error(`❌ Intro/outro detection/trimming failed:`, detectionError);
        this.logger.error(`Stack: ${(detectionError as Error).stack}`);
        this.logger.warn(`⚠️  Continuing with FULL video (intro/outro NOT removed)`);
        // Continue with original video if detection/trimming fails
        // TODO: This should be configurable - some users may want to fail transcoding instead
      }
      
      // 4. Get quality presets
      const qualities = transcodeJob.qualities.map(q => VideoQuality.fromString(q));

      // 5. Transcode to HLS (using trimmed video if available)
      const result = await this.ffmpegService.transcodeToHLS(
        sourcePathForTranscode,
        transcodeJob.outputDirectory,
        qualities,
      );

      // 6. Mark transcode job as completed
      transcodeJob.markAsCompleted(result.hlsMasterPlaylistUrl, result.thumbnailUrl);
      await this.transcodeJobRepository.save(transcodeJob);
      this.logger.log(`Transcoding completed: ${result.hlsMasterPlaylistUrl}`);

      // 7. Update Video entity with HLS URL and new duration
      if (video) {
        // Use extracted duration from transcoding result
        // Priority: trimmed duration > extracted duration > fallback to 0
        const finalDuration = trimmedDuration || result.duration || 0;
        
        video.markAsReady(
          result.hlsMasterPlaylistUrl,
          finalDuration,
          '1080p', // Default resolution (TODO: detect from transcode)
          result.thumbnailUrl || undefined,
        );
        await this.videoRepository.save(video);
        this.logger.log(`✅ Video ${video.id.value} marked as ready with HLS URL (duration: ${finalDuration}s)`);
        
        // Trigger NSFW detection on thumbnail
        try {
          await this.commandBus.execute(new DetectNSFWCommand(video.id.value));
          this.logger.log(`NSFW detection triggered for video ${video.id.value}`);
        } catch (nsfwError) {
          this.logger.warn(`NSFW detection failed for video ${video.id.value}:`, nsfwError);
          // Don't fail the entire transcode job if NSFW detection fails
        }
      }

      this.logger.log(`✅ Transcode job completed successfully: ${jobId}`);

      // 8. Cleanup source files ONLY AFTER SUCCESS
      await this.cleanupSourceFiles(jobId);
    } catch (error) {
      this.logger.error(`❌ Transcode job failed: ${jobId}`, (error as Error).stack);

      // Update job status to failed
      try {
        const transcodeJob = await this.transcodeJobRepository.findById(jobId);
        if (transcodeJob) {
          transcodeJob.markAsFailed((error as Error).message);
          await this.transcodeJobRepository.save(transcodeJob);
        }
      } catch (updateError) {
        this.logger.error(`Failed to update job status: ${updateError}`);
      }

      // DO NOT cleanup on failure - allow retry to use the same files
      this.logger.log(`⚠️ Keeping source files for potential retry (job failed)`);

      throw error; // Re-throw for BullMQ to handle retry
    }
  }

  /**
   * Cleanup source files after successful transcoding
   * Deletes ONLY from LOCAL storage (originals are NOT uploaded to MinIO anymore)
   */
  private async cleanupSourceFiles(jobId: string): Promise<void> {
    this.logger.log(`🧹 Running cleanup for job: ${jobId}`);
    
    try {
      const transcodeJob = await this.transcodeJobRepository.findById(jobId);
      if (!transcodeJob || !transcodeJob.sourceVideoPath) {
        this.logger.debug(`No source path to cleanup for job: ${jobId}`);
        return;
      }

      const fs = await import('fs/promises');
      const path = await import('path');
      
      // Normalize source path (remove ./ prefix if present)
      let normalizedSourcePath = transcodeJob.sourceVideoPath;
      if (normalizedSourcePath.startsWith('./storage/')) {
        normalizedSourcePath = normalizedSourcePath.substring('./storage/'.length);
      } else if (normalizedSourcePath.startsWith('storage/')) {
        normalizedSourcePath = normalizedSourcePath.substring('storage/'.length);
      } else if (normalizedSourcePath.startsWith('./')) {
        normalizedSourcePath = normalizedSourcePath.substring(2);
      }
      
      // Build absolute local path
      const absoluteBasePath = '/app/storage';
      const originalPath = `${absoluteBasePath}/${normalizedSourcePath}`;
      const originalDir = path.dirname(originalPath);
      
      // Files to delete: original + trimmed version
      const ext = path.extname(originalPath);
      const basename = path.basename(originalPath, ext);
      const trimmedPath = `${originalDir}/${basename}_trimmed${ext}`;
      
      // Delete original file
      try {
        await fs.access(originalPath);
        await fs.unlink(originalPath);
        this.logger.log(`🗑️ Deleted original: ${originalPath}`);
      } catch (err) {
        this.logger.debug(`Original not found: ${originalPath}`);
      }
      
      // Delete trimmed file (if exists)
      try {
        await fs.access(trimmedPath);
        await fs.unlink(trimmedPath);
        this.logger.log(`🗑️ Deleted trimmed: ${trimmedPath}`);
      } catch (err) {
        this.logger.debug(`Trimmed not found: ${trimmedPath}`);
      }
      
      // Delete empty directory
      try {
        const remainingFiles = await fs.readdir(originalDir);
        if (remainingFiles.length === 0) {
          await fs.rmdir(originalDir);
          this.logger.log(`🗑️ Deleted empty directory: ${originalDir}`);
        }
      } catch (dirError) {
        this.logger.debug(`Could not delete directory: ${(dirError as Error).message}`);
      }
      
      this.logger.log(`✅ Cleanup complete for job: ${jobId}`);
    } catch (cleanupError) {
      this.logger.warn(`Cleanup failed (non-critical):`, cleanupError);
      // Don't fail the entire job if cleanup fails - transcoding already succeeded
    }
  }
}
