/**
 * FFmpeg Service
 * 
 * Application Layer: Video transcoding with FFmpeg
 * - HLS conversion (multiple qualities)
 * - Thumbnail generation
 * - Progress tracking
 * 
 * Reference: ADR-006 - HLS for Video Streaming
 * Reference: MASTER-PLAN - FFmpeg 7.x for video processing
 */

import { Injectable, Logger } from '@nestjs/common';
import { StorageService } from '../../../storage/application/services/storage.service';
import { VideoQuality } from '../../domain/value-objects/video-quality.vo';
import * as ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';
import * as fs from 'fs/promises';
import * as os from 'os';

export interface TranscodeResult {
  hlsMasterPlaylistUrl: string;
  thumbnailUrl?: string;
  completedQualities: string[];
  duration?: number; // Extracted duration in seconds
}

@Injectable()
export class FFmpegService {
  private readonly logger = new Logger(FFmpegService.name);
  private readonly tmpDir: string;
  private readonly UPLOAD_CONCURRENCY = 10; // Upload max 10 files simultan

  constructor(private readonly storageService: StorageService) {
    this.tmpDir = path.join(os.tmpdir(), 'transcoder');
  }

  /**
   * Upload files în batch-uri cu concurrency limit
   * Previne memory overflow și connection pool exhaustion pentru videouri mari
   */
  private async uploadFilesInBatches(
    files: Array<{ buffer: Buffer; storagePath: string }>,
  ): Promise<string[]> {
    const results: string[] = [];
    const totalBatches = Math.ceil(files.length / this.UPLOAD_CONCURRENCY);

    this.logger.log(`📤 Uploading ${files.length} files în ${totalBatches} batch-uri (${this.UPLOAD_CONCURRENCY} files/batch)`);

    for (let i = 0; i < files.length; i += this.UPLOAD_CONCURRENCY) {
      const batch = files.slice(i, i + this.UPLOAD_CONCURRENCY);
      const batchNumber = Math.floor(i / this.UPLOAD_CONCURRENCY) + 1;
      
      this.logger.log(`📦 Batch ${batchNumber}/${totalBatches}: Uploading ${batch.length} files...`);
      
      const batchResults = await Promise.all(
        batch.map(({ buffer, storagePath }) => 
          this.storageService.uploadFile(buffer, storagePath)
        )
      );
      
      results.push(...batchResults);
      
      this.logger.log(`✅ Batch ${batchNumber}/${totalBatches} complete (${results.length}/${files.length} total)`);
    }

    this.logger.log(`🎉 All ${files.length} files uploaded successfully!`);
    return results;
  }

  /**
   * Extract video duration using ffprobe
   * Extracts actual duration from video file metadata
   */
  async extractDuration(videoPath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) {
          this.logger.error(`Failed to extract duration: ${err.message}`);
          reject(err);
          return;
        }

        const duration = metadata.format?.duration || 0;
        const durationInSeconds = Math.floor(duration);
        
        this.logger.log(`✅ Extracted duration: ${durationInSeconds}s`);
        resolve(durationInSeconds);
      });
    });
  }

  /**
   * Transcode video to HLS with multiple qualities
   */
  async transcodeToHLS(
    sourceVideoPath: string,
    outputDirectory: string,
    qualities: VideoQuality[],
  ): Promise<TranscodeResult> {
    this.logger.log(`Starting HLS transcoding: ${sourceVideoPath}`);

    try {
      // 1. Create temp directory
      const tempPath = path.join(this.tmpDir, outputDirectory);
      await fs.mkdir(tempPath, { recursive: true });

      // 2. Get local source video path
      let localSourcePath: string;
      
      if (sourceVideoPath.startsWith('./') || sourceVideoPath.startsWith('/')) {
        // File is already local
        this.logger.log(`Using local source video: ${sourceVideoPath}`);
        localSourcePath = sourceVideoPath;
      } else {
        // Download source video from storage
        this.logger.log(`Downloading source video from storage...`);
        const sourceBuffer = await this.storageService.downloadFile(sourceVideoPath);
        localSourcePath = path.join(tempPath, 'source.mp4');
        await fs.writeFile(localSourcePath, sourceBuffer);
      }

      // 3. Transcode each quality
      const completedQualities: string[] = [];
      
      for (const quality of qualities) {
        this.logger.log(`Transcoding quality: ${quality.value}`);
        await this.transcodeQuality(localSourcePath, tempPath, quality);
        completedQualities.push(quality.value);
      }

      // 4. Generate master playlist
      const masterPlaylist = this.generateMasterPlaylist(qualities);
      const masterPlaylistPath = path.join(tempPath, 'master.m3u8');
      await fs.writeFile(masterPlaylistPath, masterPlaylist);

      // 5. Extract video duration
      this.logger.log(`Extracting video duration...`);
      const duration = await this.extractDuration(localSourcePath);
      this.logger.log(`Video duration: ${duration} seconds`);

      // 6. Generate thumbnail
      this.logger.log(`Generating thumbnail...`);
      const thumbnailPath = path.join(tempPath, 'thumbnail.jpg');
      await this.generateThumbnail(localSourcePath, thumbnailPath);

      // 7. Upload all files to storage (în batch-uri pentru a preveni memory overflow)
      this.logger.log(`📦 Preparing files for batch upload...`);
      const filesToUpload: Array<{ buffer: Buffer; storagePath: string }> = [];

      // Extract videoId from outputDirectory (e.g., './storage/transcoded/VIDEO_ID' -> 'VIDEO_ID')
      const videoId = path.basename(outputDirectory);
      this.logger.log(`Extracted videoId: ${videoId}`);

      // Prepare master playlist
      const masterBuffer = await fs.readFile(masterPlaylistPath);
      const masterStoragePath = `transcoded/${videoId}/master.m3u8`;
      filesToUpload.push({ buffer: masterBuffer, storagePath: masterStoragePath });

      // Prepare quality playlists and segments
      for (const quality of qualities) {
        const qualityDir = path.join(tempPath, quality.value);
        const files = await fs.readdir(qualityDir);
        
        this.logger.log(`📁 Found ${files.length} files for quality ${quality.value}`);
        
        for (const file of files) {
          const filePath = path.join(qualityDir, file);
          const fileBuffer = await fs.readFile(filePath);
          const storagePath = `transcoded/${videoId}/${quality.value}/${file}`;
          filesToUpload.push({ buffer: fileBuffer, storagePath });
        }
      }

      // Prepare thumbnail
      const thumbnailBuffer = await fs.readFile(thumbnailPath);
      const thumbnailStoragePath = `transcoded/${videoId}/thumbnail.jpg`;
      filesToUpload.push({ buffer: thumbnailBuffer, storagePath: thumbnailStoragePath });

      this.logger.log(`📊 Total files to upload: ${filesToUpload.length}`);

      // Upload în batch-uri cu concurrency limit
      const urls = await this.uploadFilesInBatches(filesToUpload);
      const hlsMasterPlaylistUrl = urls[0];
      const thumbnailUrl = urls[urls.length - 1];

      // 8. Cleanup temp files
      await fs.rm(tempPath, { recursive: true, force: true });

      this.logger.log(`✅ HLS transcoding completed: ${hlsMasterPlaylistUrl}`);

      return {
        hlsMasterPlaylistUrl,
        thumbnailUrl,
        completedQualities,
        duration, // Return extracted duration
      };
    } catch (error) {
      const err = error as Error;
      this.logger.error(`Transcoding failed: ${err.message}`, err.stack);
      throw new Error(`Transcoding failed: ${err.message}`);
    }
  }

  /**
   * Transcode single quality variant
   * 
   * CPU LIMITING: Uses -threads to limit CPU usage per MASTER-PLAN.md
   * Default: 2 threads per transcode (configurable via FFMPEG_THREADS env)
   */
  private async transcodeQuality(
    sourceVideo: string,
    outputPath: string,
    quality: VideoQuality,
  ): Promise<void> {
    const qualityDir = path.join(outputPath, quality.value);
    await fs.mkdir(qualityDir, { recursive: true });

    const playlistPath = path.join(qualityDir, 'playlist.m3u8');
    
    // CPU limiting: use max 2 threads by default (prevents 100% CPU usage)
    const maxThreads = process.env.FFMPEG_THREADS || '2';
    this.logger.log(`🔧 Using ${maxThreads} threads for transcoding ${quality.value}`);

    return new Promise((resolve, reject) => {
      ffmpeg(sourceVideo)
        .outputOptions([
          `-threads ${maxThreads}`,  // LIMIT CPU USAGE
          '-c:v libx264',
          '-preset medium',          // Balance between speed and compression
          '-c:a aac',
          `-b:v ${quality.bitrate}k`,
          '-b:a 128k',
          `-s ${quality.resolution}`,
          '-profile:v main',
          '-level 4.0',
          '-start_number 0',
          '-hls_time 6',
          '-hls_list_size 0',
          '-hls_segment_type mpegts',
          '-f hls',
        ])
        .output(playlistPath)
        .on('end', () => {
          this.logger.log(`Quality ${quality.value} transcoded successfully`);
          resolve();
        })
        .on('error', (err) => {
          this.logger.error(`Quality ${quality.value} transcoding failed: ${err.message}`);
          reject(err);
        })
        .on('progress', (progress: { percent?: number; frames?: number; currentFps?: number; currentKbps?: number }) => {
          if (progress.percent) {
            this.logger.debug(`${quality.value}: ${progress.percent.toFixed(1)}%`);
          }
        })
        .run();
    });
  }

  /**
   * Generate HLS master playlist
   */
  private generateMasterPlaylist(qualities: VideoQuality[]): string {
    let playlist = '#EXTM3U\n#EXT-X-VERSION:3\n\n';

    for (const quality of qualities) {
      const bandwidth = quality.bitrate * 1000; // Convert to bps
      
      playlist += `#EXT-X-STREAM-INF:BANDWIDTH=${bandwidth},RESOLUTION=${quality.resolution}\n`;
      playlist += `${quality.value}/playlist.m3u8\n\n`;
    }

    return playlist;
  }

  /**
   * Generate video thumbnail
   */
  private async generateThumbnail(
    sourceVideo: string,
    outputPath: string,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg(sourceVideo)
        .screenshots({
          timestamps: ['30%'],  // 30% to avoid intro remnants and get better content
          filename: 'thumbnail.jpg',
          folder: path.dirname(outputPath),
          size: '1280x720',
        })
        .on('end', () => {
          this.logger.log('Thumbnail generated successfully');
          resolve();
        })
        .on('error', (err) => {
          this.logger.error(`Thumbnail generation failed: ${err.message}`);
          reject(err);
        });
    });
  }
}
