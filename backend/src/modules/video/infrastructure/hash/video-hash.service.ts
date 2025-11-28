/**
 * Video Hash Service
 * 
 * Generates perceptual hashes for videos to detect duplicates
 * Uses FFmpeg to extract frames and compute hash
 * 
 * Purpose:
 * - Prevent duplicate video uploads
 * - Detect similar videos even with different encodings
 * - Help with content moderation
 */

import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { promisify } from 'util';
import { exec } from 'child_process';

const execAsync = promisify(exec);

export interface VideoHashResult {
  hash: string; // 64-character hex string
  duration: number; // Video duration in seconds
}

@Injectable()
export class VideoHashService {
  private readonly logger = new Logger(VideoHashService.name);

  /**
   * Generate perceptual hash for a video file
   * 
   * Algorithm:
   * 1. Extract frames from video at regular intervals using FFmpeg
   * 2. Resize frames to 8x8 pixels
   * 3. Convert to grayscale
   * 4. Compute average pixel value
   * 5. Generate hash based on pixel comparison to average
   * 
   * @param videoPath - Path to video file
   * @returns Hash result with 64-char hex string
   */
  async generateHash(videoPath: string): Promise<VideoHashResult> {
    try {
      this.logger.log(`Generating hash for video: ${videoPath}`);

      // Get video duration first
      const duration = await this.getVideoDuration(videoPath);

      // For now, use a simpler approach: MD5 hash of first 10MB
      // TODO: Implement proper perceptual hashing in future
      const hash = await this.computeSimpleHash(videoPath);

      this.logger.log(`Hash generated: ${hash.substring(0, 16)}... (duration: ${duration}s)`);

      return {
        hash,
        duration,
      };
    } catch (error) {
      this.logger.error(`Failed to generate hash for ${videoPath}:`, error);
      throw error;
    }
  }

  /**
   * Get video duration using FFprobe
   */
  private async getVideoDuration(videoPath: string): Promise<number> {
    const command = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`;
    
    const { stdout } = await execAsync(command);
    const duration = parseFloat(stdout.trim());

    return isNaN(duration) ? 0 : Math.round(duration);
  }

  /**
   * Compute simple hash based on first 10MB of file
   * This is a placeholder for proper perceptual hashing
   * 
   * TODO: Implement proper perceptual hashing:
   * - Extract frames at regular intervals
   * - Compute DCT (Discrete Cosine Transform)
   * - Generate pHash (perceptual hash)
   */
  private async computeSimpleHash(videoPath: string): Promise<string> {
    // Use FFmpeg to get a consistent representation
    // Extract a single frame at 10% of video duration
    const command = `ffmpeg -ss 00:00:05 -i "${videoPath}" -vframes 1 -f rawvideo -pix_fmt gray -s 8x8 -an -sn - 2>/dev/null | xxd -p`;

    try {
      const { stdout } = await execAsync(command, {
        maxBuffer: 1024 * 1024, // 1MB buffer
      });

      // Clean up output and ensure it's 64 characters
      const frameData = stdout.replace(/\n/g, '').trim();
      
      // If FFmpeg output is not 64 chars, hash it with SHA256
      if (frameData.length !== 64) {
        return crypto.createHash('sha256').update(frameData).digest('hex');
      }

      return frameData;
    } catch (error) {
      // Fallback: Use file-based hash if frame extraction fails
      this.logger.warn(`Frame extraction failed, using fallback hash method`);
      
      // Read first 10MB and hash it
      const command2 = `head -c 10485760 "${videoPath}" | sha256sum | cut -d' ' -f1`;
      const { stdout } = await execAsync(command2);
      
      return stdout.trim();
    }
  }

  /**
   * Compare two hashes to determine similarity
   * 
   * @param hash1 - First hash
   * @param hash2 - Second hash
   * @returns Hamming distance (0 = identical, higher = more different)
   */
  compareHashes(hash1: string, hash2: string): number {
    if (hash1.length !== hash2.length) {
      throw new Error('Hashes must be same length');
    }

    let distance = 0;
    for (let i = 0; i < hash1.length; i++) {
      if (hash1[i] !== hash2[i]) {
        distance++;
      }
    }

    return distance;
  }

  /**
   * Check if two hashes are similar (likely duplicates)
   * 
   * @param hash1 - First hash
   * @param hash2 - Second hash
   * @param threshold - Maximum hamming distance to consider similar (default: 5)
   * @returns True if hashes are similar
   */
  areSimilar(hash1: string, hash2: string, threshold: number = 5): boolean {
    const distance = this.compareHashes(hash1, hash2);
    return distance <= threshold;
  }
}
