/**
 * Video Extractor Service
 * 
 * Application Layer: Wrapper for yt-dlp
 * - Downloads videos from Pornhub, xHamster, xVideos
 * - Extracts metadata (title, duration, thumbnail)
 * - Saves to LOCAL storage (NOT MinIO)
 * - MinIO upload happens AFTER transcoding in TranscoderProcessor
 * 
 * Reference: MASTER-PLAN - yt-dlp integration for V1.0
 * 
 * FLOW:
 * 1. Download → LOCAL /app/storage/originals/
 * 2. Intro/outro detection → LOCAL
 * 3. Trimming → LOCAL  
 * 4. Transcoding → LOCAL
 * 5. Upload HLS to MinIO → TranscoderProcessor
 * 6. Cleanup local files → TranscoderProcessor
 */

import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { execSync } from 'child_process';
import { CategoryDetectionService } from '../../../video/application/services/category-detection.service';

export interface VideoMetadata {
  title: string;
  duration: number;
  thumbnail?: string;
  description?: string;
  originalUrl: string;
  source: string;
}

export interface DownloadResult {
  metadata: VideoMetadata;
  localPath: string;        // Full path to local file: /app/storage/originals/{jobId}/{file}
  storagePath: string;      // Relative path: originals/{jobId}/{file}
  detectedCategories?: string[];
}

@Injectable()
export class VideoExtractorService {
  private readonly logger = new Logger(VideoExtractorService.name);
  private readonly localStorageBase = '/app/storage';

  constructor(
    private readonly categoryDetection: CategoryDetectionService,
  ) {}

  /**
   * Download video and save to LOCAL storage
   * NO MinIO upload here - that happens after transcoding
   */
  async downloadAndSaveLocally(sourceUrl: string, jobId: string): Promise<DownloadResult> {
    this.logger.log(`Starting download: ${sourceUrl}`);

    // Create local storage directory for this job
    const localDir = path.join(this.localStorageBase, 'originals', jobId);
    
    try {
      // 1. Create local storage directory
      await fs.mkdir(localDir, { recursive: true });
      this.logger.log(`📁 Created local directory: ${localDir}`);

      // 2. Extract metadata first
      const metadata = await this.extractMetadata(sourceUrl);
      this.logger.log(`Metadata extracted: ${metadata.title} (${metadata.duration}s)`);

      // 3. Download video directly to local storage
      const outputTemplate = path.join(localDir, '%(id)s.%(ext)s');
      const downloadedFile = await this.downloadVideo(sourceUrl, outputTemplate);
      this.logger.log(`✅ Video downloaded to LOCAL: ${downloadedFile}`);

      // 4. Get file info
      const fileName = path.basename(downloadedFile);
      const storagePath = `originals/${jobId}/${fileName}`;
      const fileStats = await fs.stat(downloadedFile);
      const sizeMB = (fileStats.size / 1024 / 1024).toFixed(2);
      
      this.logger.log(`📦 File size: ${sizeMB}MB`);
      this.logger.log(`📍 Local path: ${downloadedFile}`);
      this.logger.log(`📍 Storage path: ${storagePath}`);

      // 5. Auto-detect categories
      const detectedCategories = await this.categoryDetection.detectCategories(
        metadata.title,
        metadata.description,
      );
      this.logger.log(`Auto-detected ${detectedCategories.length} categories: ${detectedCategories.join(', ')}`);

      return {
        metadata,
        localPath: downloadedFile,
        storagePath,
        detectedCategories,
      };
    } catch (error) {
      const err = error as Error;
      this.logger.error(`Download failed: ${err.message}`, err.stack);
      
      // Cleanup on error
      try {
        await fs.rm(localDir, { recursive: true, force: true });
      } catch {}
      
      throw new Error(`Video download failed: ${err.message}`);
    }
  }

  /**
   * Extract video metadata without downloading
   * Uses execSync to avoid I/O issues in Docker
   */
  private async extractMetadata(url: string): Promise<VideoMetadata> {
    try {
      const ytDlpPath = '/usr/local/bin/yt-dlp';
      const cmd = `${ytDlpPath} "${url}" --dump-single-json --no-check-certificate --no-warnings 2>/dev/null`;
      
      const output = execSync(cmd, {
        encoding: 'utf8',
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
        timeout: 60000, // 60 second timeout
      });
      
      const info = JSON.parse(output);

      return {
        title: info.title || 'Untitled',
        duration: info.duration || 0,
        thumbnail: info.thumbnail,
        originalUrl: url,
        source: this.getSourceFromUrl(url),
      };
    } catch (error) {
      const err = error as Error;
      this.logger.error(`Metadata extraction failed: ${err.message}`);
      throw new Error(`Failed to extract metadata: ${err.message}`);
    }
  }

  /**
   * Download video file
   * Uses execSync to avoid I/O issues in Docker
   */
  private async downloadVideo(url: string, outputTemplate: string): Promise<string> {
    try {
      // Ensure temp directory exists and has proper permissions
      const dir = path.dirname(outputTemplate);
      await fs.mkdir(dir, { recursive: true });
      
      const ytDlpPath = '/usr/local/bin/yt-dlp';
      const cmd = `${ytDlpPath} "${url}" -o "${outputTemplate}" -f "best[ext=mp4]/best" --no-check-certificate --no-warnings --retries 3 --fragment-retries 3 2>&1`;
      
      execSync(cmd, {
        encoding: 'utf8',
        maxBuffer: 50 * 1024 * 1024, // 50MB buffer for download output
        timeout: 600000, // 10 minute timeout for large videos
        stdio: ['pipe', 'pipe', 'pipe'], // Explicit stdio to avoid I/O issues
      });

      // Find downloaded file
      const files = await fs.readdir(dir);
      const videoFile = files.find((f: string) => 
        f.endsWith('.mp4') || f.endsWith('.webm') || f.endsWith('.mkv')
      );
      
      if (!videoFile) {
        throw new Error('Downloaded file not found');
      }

      return path.join(dir, videoFile);
    } catch (error) {
      const err = error as Error;
      throw new Error(`Download failed: ${err.message}`);
    }
  }

  /**
   * Detect video source from URL
   */
  private getSourceFromUrl(url: string): string {
    if (url.includes('pornhub.com')) return 'pornhub';
    if (url.includes('xhamster.com')) return 'xhamster';
    if (url.includes('xvideos.com')) return 'xvideos';
    return 'unknown';
  }
}
