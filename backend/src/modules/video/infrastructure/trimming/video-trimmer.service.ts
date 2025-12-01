/**
 * Video Trimmer Service
 * 
 * Trims intro/outro from videos using FFmpeg
 */

import { Injectable, Logger } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';

const execAsync = promisify(exec);

export interface TrimResult {
  trimmedPath: string;
  originalDuration: number;
  newDuration: number;
  bytesRemoved: number;
}

@Injectable()
export class VideoTrimmerService {
  private readonly logger = new Logger(VideoTrimmerService.name);

  /**
   * Trim intro and outro from video
   * 
   * @param inputPath - Original video path
   * @param introEnd - End timestamp of intro (in seconds)
   * @param outroStart - Start timestamp of outro (in seconds)
   * @returns Path to trimmed video and trim statistics
   */
  async trimVideo(
    inputPath: string,
    introEnd?: number | null,
    outroStart?: number | null,
  ): Promise<TrimResult> {
    this.logger.log(`Starting trim for: ${inputPath}`);
    this.logger.log(`Intro ends at: ${introEnd}s, Outro starts at: ${outroStart}s`);

    // If no trimming needed, return original
    if (!introEnd && !outroStart) {
      const duration = await this.getVideoDuration(inputPath);
      
      return {
        trimmedPath: inputPath,
        originalDuration: duration,
        newDuration: duration,
        bytesRemoved: 0,
      };
    }

    // Get original video info
    const originalDuration = await this.getVideoDuration(inputPath);
    const originalSize = (await fs.stat(inputPath)).size;

    // Calculate trim points
    const startTime = introEnd || 0;
    const endTime = outroStart || originalDuration;
    const newDuration = endTime - startTime;

    // Generate output path
    const parsedPath = path.parse(inputPath);
    const trimmedPath = path.join(
      parsedPath.dir,
      `${parsedPath.name}_trimmed${parsedPath.ext}`
    );

    try {
      // Build FFmpeg command for PRECISE trimming
      // IMPORTANT: -ss AFTER -i for frame-accurate cutting (slower but precise)
      // Re-encode first few seconds to ensure clean cut, then copy rest
      const command = [
        'ffmpeg',
        '-y', // Overwrite output
        '-i', `"${inputPath}"`, // Input file FIRST
        '-ss', startTime.toString(), // Start time AFTER input (precise)
        '-t', newDuration.toString(), // Duration to keep
        // Re-encode video for precise cut (fast preset for speed)
        '-c:v', 'libx264',
        '-preset', 'fast',
        '-crf', '18', // High quality
        '-c:a', 'aac',
        '-b:a', '128k',
        '-avoid_negative_ts', 'make_zero', // Fix timestamps
        '-fflags', '+genpts', // Generate presentation timestamps
        `"${trimmedPath}"`,
      ].join(' ');

      this.logger.log(`Executing: ${command}`);

      const { stderr } = await execAsync(command, {
        maxBuffer: 50 * 1024 * 1024, // 50MB buffer
      });

      if (stderr) {
        this.logger.debug(`FFmpeg stderr: ${stderr}`);
      }

      // Verify trimmed file exists
      const trimmedStats = await fs.stat(trimmedPath);
      const bytesRemoved = originalSize - trimmedStats.size;

      this.logger.log(`Trim successful!`);
      this.logger.log(`Original: ${originalDuration.toFixed(2)}s (${(originalSize / 1024 / 1024).toFixed(2)}MB)`);
      this.logger.log(`Trimmed: ${newDuration.toFixed(2)}s (${(trimmedStats.size / 1024 / 1024).toFixed(2)}MB)`);
      this.logger.log(`Removed: ${(bytesRemoved / 1024 / 1024).toFixed(2)}MB`);

      return {
        trimmedPath,
        originalDuration,
        newDuration,
        bytesRemoved,
      };

    } catch (error) {
      const err = error as Error;
      this.logger.error(`Failed to trim video: ${err.message}`, err.stack);
      
      // Cleanup failed trim file
      try {
        await fs.unlink(trimmedPath);
      } catch {}

      throw new Error(`Video trimming failed: ${err.message}`);
    }
  }

  /**
   * Get video duration using ffprobe
   */
  private async getVideoDuration(videoPath: string): Promise<number> {
    const command = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`;
    
    try {
      const { stdout } = await execAsync(command);
      return parseFloat(stdout.trim());
    } catch (error) {
      const err = error as Error;
      this.logger.error(`Failed to get video duration: ${err.message}`);
      throw new Error(`Could not determine video duration: ${err.message}`);
    }
  }

  /**
   * Cleanup original video after successful trim
   */
  async cleanupOriginal(originalPath: string): Promise<void> {
    try {
      await fs.unlink(originalPath);
      this.logger.log(`Cleaned up original file: ${originalPath}`);
    } catch (error) {
      const err = error as Error;
      this.logger.warn(`Failed to cleanup original file: ${err.message}`);
    }
  }
}
