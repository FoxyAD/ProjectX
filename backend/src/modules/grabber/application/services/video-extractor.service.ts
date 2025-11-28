/**
 * Video Extractor Service
 * 
 * Application Layer: Wrapper for yt-dlp
 * - Downloads videos from Pornhub, xHamster, xVideos
 * - Extracts metadata (title, duration, thumbnail)
 * - Handles errors and rate limits
 * 
 * Reference: MASTER-PLAN - yt-dlp integration for V1.0
 */

import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { StorageService } from '../../../storage/application/services/storage.service';
import { CategoryDetectionService } from '../../../video/application/services/category-detection.service';
const ytDlp = require('yt-dlp-exec');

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
  downloadedPath: string;
  storagePath: string;
  publicUrl: string;
  detectedCategories?: string[];
}

@Injectable()
export class VideoExtractorService {
  private readonly logger = new Logger(VideoExtractorService.name);
  private readonly tmpDir: string;

  constructor(
    private readonly storageService: StorageService,
    private readonly categoryDetection: CategoryDetectionService,
  ) {
    this.tmpDir = path.join(os.tmpdir(), 'grabber');
  }

  /**
   * Download video and upload to storage
   */
  async downloadAndUpload(sourceUrl: string, jobId: string): Promise<DownloadResult> {
    this.logger.log(`Starting download: ${sourceUrl}`);

    const tempPath = path.join(this.tmpDir, jobId);
    let downloadedFile: string | undefined;

    try {
      // 1. Create temp directory
      await fs.mkdir(tempPath, { recursive: true });

      // 2. Extract metadata first
      const metadata = await this.extractMetadata(sourceUrl);
      this.logger.log(`Metadata extracted: ${metadata.title} (${metadata.duration}s)`);

      // 3. Download video
      const outputTemplate = path.join(tempPath, '%(id)s.%(ext)s');
      downloadedFile = await this.downloadVideo(sourceUrl, outputTemplate);
      this.logger.log(`Video downloaded to: ${downloadedFile}`);

      // 4. Upload to storage (originals folder for source videos)
      const fileName = path.basename(downloadedFile);
      const storagePath = `originals/${jobId}/${fileName}`;
      
      const fileBuffer = await fs.readFile(downloadedFile);
      const publicUrl = await this.storageService.uploadFile(fileBuffer, storagePath);
      
      this.logger.log(`Video uploaded to storage: ${publicUrl}`);

      // 5. Auto-detect categories
      const detectedCategories = await this.categoryDetection.detectCategories(
        metadata.title,
        metadata.description,
      );
      this.logger.log(`Auto-detected ${detectedCategories.length} categories: ${detectedCategories.join(', ')}`);

      return {
        metadata,
        downloadedPath: downloadedFile,
        storagePath,
        publicUrl,
        detectedCategories, // Return for attaching to video
      };
    } catch (error) {
      const err = error as Error;
      this.logger.error(`Download failed: ${err.message}`, err.stack);
      throw new Error(`Video download failed: ${err.message}`);
    } finally {
      // 6. ALWAYS cleanup temp files (even on error)
      try {
        await fs.rm(tempPath, { recursive: true, force: true });
        this.logger.log(`🗑️ Cleaned up temp files: ${tempPath}`);
      } catch (cleanupError) {
        this.logger.warn(`Failed to cleanup temp files: ${(cleanupError as Error).message}`);
      }
    }
  }

  /**
   * Extract video metadata without downloading
   */
  private async extractMetadata(url: string): Promise<VideoMetadata> {
    try {
      const info = await ytDlp(url, {
        dumpSingleJson: true,
        noCheckCertificate: true,
        noWarnings: true,
        preferFreeFormats: true,
      }) as any;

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
   */
  private async downloadVideo(url: string, outputTemplate: string): Promise<string> {
    try {
      await ytDlp(url, {
        output: outputTemplate,
        format: 'best[ext=mp4]/best',
        noCheckCertificate: true,
        noWarnings: true,
      });

      // Find downloaded file
      const dir = path.dirname(outputTemplate);
      const files = await fs.readdir(dir);
      const videoFile = files.find((f: string) => f.endsWith('.mp4') || f.endsWith('.webm'));
      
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
