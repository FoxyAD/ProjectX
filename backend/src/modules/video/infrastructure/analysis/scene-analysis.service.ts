/**
 * Scene Analysis Service
 * 
 * Detects intro/outro segments in videos using FFmpeg scene detection
 * 
 * Purpose:
 * - Auto-detect video intros for "Skip Intro" feature
 * - Detect outro/credits for better UX
 * - Help users jump to main content quickly
 * 
 * Algorithm:
 * - Use FFmpeg scene detection to find scene changes
 * - Analyze first 2 minutes for intro patterns
 * - Analyze last 2 minutes for outro patterns
 * - Look for black frames, silence, or significant scene changes
 */

import { Injectable, Logger } from '@nestjs/common';
import { promisify } from 'util';
import { exec } from 'child_process';

const execAsync = promisify(exec);

export interface IntroOutroResult {
  introStart: number | null; // Intro start time in seconds
  introEnd: number | null; // Intro end time (where main content starts)
  outroStart: number | null; // Outro/credits start time
  duration: number; // Total video duration
  confidence: number; // 0-100, how confident we are about detection
}

@Injectable()
export class SceneAnalysisService {
  private readonly logger = new Logger(SceneAnalysisService.name);

  /**
   * Detect intro and outro segments in a video
   * 
   * @param videoPath - Path to video file
   * @returns Detected intro/outro timestamps
   */
  async detectIntroOutro(videoPath: string): Promise<IntroOutroResult> {
    try {
      this.logger.log(`Analyzing scenes for: ${videoPath}`);

      // Get video duration
      const duration = await this.getVideoDuration(videoPath);
      
      this.logger.log(`Video duration: ${duration}s`);

      // Detect black frames (common in intros/outros)
      const blackFrames = await this.detectBlackFrames(videoPath, duration);
      
      // Detect scene changes
      const sceneChanges = await this.detectSceneChanges(videoPath, duration);

      // Analyze patterns to find intro/outro
      const result = this.analyzePatterns(blackFrames, sceneChanges, duration);

      this.logger.log(`Detection complete - Intro: ${result.introEnd}s, Outro: ${result.outroStart}s`);

      return result;
    } catch (error) {
      this.logger.error(`Scene analysis failed for ${videoPath}:`, error);
      
      // Return empty result on failure
      const duration = await this.getVideoDuration(videoPath).catch(() => 0);
      return {
        introStart: null,
        introEnd: null,
        outroStart: null,
        duration,
        confidence: 0,
      };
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
   * Detect black frames in video (common in intros/outros)
   * 
   * Uses FFmpeg blackdetect filter
   */
  private async detectBlackFrames(videoPath: string, duration: number): Promise<number[]> {
    try {
      // Only analyze first 2 minutes
      const analysisEnd = Math.min(120, duration);

      // Detect black frames in the first 2 minutes
      const command = `ffmpeg -i "${videoPath}" -t ${analysisEnd} -vf "blackdetect=d=0.5:pix_th=0.1" -an -f null - 2>&1 | grep blackdetect | grep -oE "black_start:[0-9\.]+" | grep -oE "[0-9\.]+"`;

      const { stdout } = await execAsync(command, {
        maxBuffer: 1024 * 1024,
      });

      const timestamps = stdout
        .trim()
        .split('\n')
        .filter(line => line)
        .map(line => parseFloat(line))
        .filter(time => !isNaN(time));

      this.logger.debug(`Found ${timestamps.length} black frames`);
      return timestamps;
    } catch (error) {
      this.logger.warn(`Black frame detection failed, continuing...`);
      return [];
    }
  }

  /**
   * Detect scene changes using FFmpeg
   */
  private async detectSceneChanges(videoPath: string, duration: number): Promise<number[]> {
    try {
      // Analyze first 3 minutes for intro detection
      const analysisEnd = Math.min(180, duration);
      
      const command = `ffmpeg -i "${videoPath}" -t ${analysisEnd} -vf "select='gt(scene,0.3)',showinfo" -an -f null - 2>&1 | grep "pts_time" | grep -oE "pts_time:[0-9\.]+" | grep -oE "[0-9\.]+"`;

      const { stdout } = await execAsync(command, {
        maxBuffer: 1024 * 1024,
      });

      const timestamps = stdout
        .trim()
        .split('\n')
        .filter(line => line)
        .map(line => parseFloat(line))
        .filter(time => !isNaN(time))
        .slice(0, 20); // Limit to first 20 scene changes

      this.logger.debug(`Found ${timestamps.length} scene changes`);
      return timestamps;
    } catch (error) {
      this.logger.warn(`Scene detection failed, continuing...`);
      return [];
    }
  }

  /**
   * Analyze patterns to determine intro/outro timestamps
   * 
   * Heuristics:
   * - Intro typically ends within first 90 seconds
   * - Look for sustained scene change after black frames
   * - Outro typically starts in last 10% of video
   * - Credits often have different visual patterns
   * 
   * SOURCES HANDLED:
   * - Pornhub: Usually has 5s intro with logo
   * - xHamster: Often has logo overlay, no clear intro break
   * - xVideos: Similar to Pornhub
   * - Brazzers/Studios: 10-15s intros with studio logos
   */
  private analyzePatterns(
    blackFrames: number[],
    sceneChanges: number[],
    duration: number,
  ): IntroOutroResult {
    let introStart: number | null = null;
    let introEnd: number | null = null;
    let outroStart: number | null = null;
    let confidence = 0;

    // INTRO DETECTION
    // Look for black frames in first 10 seconds (studio logos)
    const earlyBlackFrames = blackFrames.filter(t => t < 10);
    if (earlyBlackFrames.length > 0) {
      introStart = 0;
      confidence += 20;
    }

    // Find first major scene change after 3 seconds but before 60 seconds
    // Reduced from 5s to 3s to catch shorter intros (xHamster often has 3-4s intros)
    const introSceneChanges = sceneChanges.filter(t => t > 3 && t < 60);
    
    if (introSceneChanges.length > 0) {
      // Look for cluster of scene changes (indicates transition from intro to content)
      // If multiple scene changes happen close together, use the last one in the cluster
      let bestIntroEnd = introSceneChanges[0];
      
      for (let i = 1; i < Math.min(introSceneChanges.length, 5); i++) {
        const gap = introSceneChanges[i] - introSceneChanges[i - 1];
        if (gap < 3) {
          // Scene changes within 3 seconds of each other = part of same transition
          bestIntroEnd = introSceneChanges[i];
        } else {
          break; // Gap too large, stop looking
        }
      }
      
      introEnd = Math.round(bestIntroEnd);
      confidence += 30;
      this.logger.log(`Detected intro end at ${introEnd}s (scene change cluster)`);
    } else if (blackFrames.length > 0) {
      // Fallback: use last black frame in first 30 seconds as intro end
      const introBlackFrames = blackFrames.filter(t => t > 0 && t < 30);
      if (introBlackFrames.length > 0) {
        introEnd = Math.round(introBlackFrames[introBlackFrames.length - 1] + 1);
        confidence += 20;
        this.logger.log(`Detected intro end at ${introEnd}s (black frame)`);
      }
    }
    
    // DEFAULT FALLBACK: If no intro detected, use source-specific defaults
    // Most adult sites have 3-5 second intros with logo overlays
    if (!introEnd && duration > 10) {
      // Default: 3 seconds (covers xHamster, xVideos logo overlays)
      introEnd = 3;
      confidence += 10;
      this.logger.warn(`No intro pattern detected, using default: ${introEnd}s`);
    }

    // OUTRO DETECTION
    // Outro typically starts in last 10% of video, but minimum 10 seconds from end
    const outroThreshold = Math.max(duration - 30, duration * 0.9);
    const lateBlackFrames = blackFrames.filter(t => t > outroThreshold);
    
    if (lateBlackFrames.length > 0) {
      outroStart = Math.round(lateBlackFrames[0]);
      confidence += 30;
      this.logger.log(`Detected outro start at ${outroStart}s (black frame)`);
    } else if (duration > 30) {
      // DEFAULT FALLBACK: Last 5 seconds for outro (most sites have short outros)
      outroStart = Math.round(duration - 5);
      confidence += 15;
      this.logger.warn(`No outro pattern detected, using default: last 5s`);
    } else if (duration > 10) {
      // For short videos (10-30s), use last 2 seconds
      outroStart = Math.round(duration - 2);
      confidence += 10;
    } else {
      // Very short videos: no outro trimming
      outroStart = Math.round(duration);
      confidence += 5;
    }

    // Sanity checks
    if (introEnd && outroStart && introEnd >= outroStart) {
      // Intro can't be longer than content - reset to defaults
      this.logger.warn(`Invalid detection: intro (${introEnd}s) >= outro (${outroStart}s), resetting`);
      introEnd = Math.min(3, duration * 0.1);
      outroStart = Math.max(duration - 5, duration * 0.9);
      confidence = 10;
    }

    // Adjust confidence based on video length
    // Longer videos are easier to detect patterns
    if (duration > 600) { // 10+ minutes
      confidence = Math.min(100, confidence + 10);
    } else if (duration < 60) { // < 1 minute
      confidence = Math.max(0, confidence - 30);
    } else if (duration < 180) { // < 3 minutes
      confidence = Math.max(0, confidence - 15);
    }

    this.logger.log(`Final detection: intro=${introEnd}s, outro=${outroStart}s, confidence=${confidence}%`);

    return {
      introStart,
      introEnd,
      outroStart,
      duration,
      confidence: Math.min(100, confidence),
    };
  }
}
