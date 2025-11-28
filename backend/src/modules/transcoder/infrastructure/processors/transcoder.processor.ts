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
import { StorageService } from '../../../storage/application/services/storage.service';
import * as fs from 'fs/promises';
import * as path from 'path';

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
    private readonly storageService: StorageService,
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
      // PRODUCTION-READY: Normalize all paths consistently
      // Expected format: "originals/xxx/file.mp4" or "uploads/file.mp4"
      // Docker: /app/storage, Local: ./storage -> /app/storage
      const basePath = process.env.STORAGE_LOCAL_PATH || './storage';
      const absoluteBasePath = basePath.startsWith('/') ? basePath : '/app/storage';
      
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
      
      this.logger.log(`🔧 Path normalization: ${transcodeJob.sourceVideoPath} → ${absoluteSourcePath}`);
      
      // CRITICAL: Check if video exists locally, download from storage if not
      try {
        await fs.access(absoluteSourcePath);
        this.logger.log(`✅ Video found locally: ${absoluteSourcePath}`);
      } catch (error) {
        this.logger.warn(`⚠️  Video NOT found locally: ${absoluteSourcePath}`);
        this.logger.log(`📥 Downloading from storage provider: ${normalizedSourcePath}`);
        
        // Download from storage (MinIO/S3/SFTP)
        const videoBuffer = await this.storageService.downloadFile(normalizedSourcePath);
        
        // Ensure directory exists
        const dir = path.dirname(absoluteSourcePath);
        await fs.mkdir(dir, { recursive: true });
        
        // Save to local storage
        await fs.writeFile(absoluteSourcePath, videoBuffer);
        
        const sizeMB = (videoBuffer.length / 1024 / 1024).toFixed(2);
        this.logger.log(`✅ Downloaded ${sizeMB}MB to ${absoluteSourcePath}`);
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
   * Deletes from BOTH local storage AND S3/MinIO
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
      const localFilesToDelete: string[] = [];
      const s3FilesToDelete: string[] = [];
      let originalDir: string | null = null;
      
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
      const basePath = process.env.STORAGE_LOCAL_PATH || './storage';
      const absoluteBasePath = basePath.startsWith('/') ? basePath : '/app/storage';
      const originalPath = `${absoluteBasePath}/${normalizedSourcePath}`;
      localFilesToDelete.push(originalPath);
      s3FilesToDelete.push(normalizedSourcePath);
      originalDir = path.dirname(originalPath);
      
      // Add trimmed file to delete list (if it exists)
      const ext = path.extname(originalPath);
      const basename = path.basename(originalPath, ext);
      const trimmedPath = `${originalDir}/${basename}_trimmed${ext}`;
      localFilesToDelete.push(trimmedPath);
      // Trimmed file is only local, not uploaded to S3
      
      // 1. Delete from LOCAL storage
      let localDeletedCount = 0;
      for (const filePath of localFilesToDelete) {
        try {
          await fs.access(filePath);
          await fs.unlink(filePath);
          this.logger.log(`🗑️ Deleted local file: ${filePath}`);
          localDeletedCount++;
        } catch (err) {
          // File might not exist (e.g., no trimming happened), that's OK
          this.logger.debug(`Could not delete local ${filePath}: ${(err as Error).message}`);
        }
      }
      
      // Delete empty directory if all files were deleted
      if (originalDir && localDeletedCount > 0) {
        try {
          const remainingFiles = await fs.readdir(originalDir);
          if (remainingFiles.length === 0) {
            await fs.rmdir(originalDir);
            this.logger.log(`🗑️ Deleted empty directory: ${originalDir}`);
          }
        } catch (dirError) {
          this.logger.debug(`Could not delete directory ${originalDir}: ${(dirError as Error).message}`);
        }
      }
      
      // 2. Delete from S3/MinIO storage
      let s3DeletedCount = 0;
      for (const s3Path of s3FilesToDelete) {
        try {
          await this.storageService.deleteFile(s3Path);
          this.logger.log(`🗑️ Deleted from S3: ${s3Path}`);
          s3DeletedCount++;
        } catch (s3Error) {
          this.logger.warn(`⚠️ Could not delete from S3 ${s3Path}: ${(s3Error as Error).message}`);
          // Don't fail - file might not exist in S3 or already deleted
        }
      }
      
      this.logger.log(`✅ Cleanup complete - deleted ${localDeletedCount} local files, ${s3DeletedCount} S3 files`);
    } catch (cleanupError) {
      this.logger.warn(`Cleanup failed (non-critical):`, cleanupError);
      // Don't fail the entire job if cleanup fails - transcoding already succeeded
    }
  }
}
