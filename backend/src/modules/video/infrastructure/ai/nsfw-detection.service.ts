/**
 * NSFW Detection Service
 * 
 * Uses NSFW.js + TensorFlow to detect explicit content in images
 * 
 * Purpose:
 * - Auto-tag videos with content ratings
 * - Help with content moderation
 * - Filter videos based on user preferences
 */

import * as nsfwjs from 'nsfwjs';
import * as tf from '@tensorflow/tfjs-node';
import { Injectable, Logger } from '@nestjs/common';
import { readFile } from 'fs/promises';

export enum ContentRating {
  SAFE = 'SAFE',
  QUESTIONABLE = 'QUESTIONABLE',
  EXPLICIT = 'EXPLICIT',
  UNRATED = 'UNRATED',
}

export interface NSFWDetectionResult {
  contentRating: ContentRating;
  score: number; // 0 (safe) to 1 (explicit)
  predictions: {
    drawing: number;
    hentai: number;
    neutral: number;
    porn: number;
    sexy: number;
  };
}

@Injectable()
export class NSFWDetectionService {
  private readonly logger = new Logger(NSFWDetectionService.name);
  private model: nsfwjs.NSFWJS | null = null;
  private modelLoading: Promise<void> | null = null;

  /**
   * Load NSFW.js model (lazy loading)
   */
  private async loadModel(): Promise<void> {
    if (this.model) return;

    // If already loading, wait for it
    if (this.modelLoading) {
      await this.modelLoading;
      return;
    }

    this.modelLoading = (async () => {
      try {
        this.logger.log('Loading NSFW.js model...');
        // @ts-ignore - nsfwjs types issue
        this.model = await nsfwjs.load();
        this.logger.log('✅ NSFW.js model loaded successfully');
      } catch (error) {
        this.logger.error('Failed to load NSFW.js model:', error);
        throw error;
      } finally {
        this.modelLoading = null;
      }
    })();

    await this.modelLoading;
  }

  /**
   * Detect NSFW content from image file path
   * 
   * @param imagePath - Path to image file (thumbnail)
   * @returns NSFW detection result with content rating
   */
  async detectFromFile(imagePath: string): Promise<NSFWDetectionResult> {
    try {
      // Load model if not loaded
      await this.loadModel();

      // Read image file
      const imageBuffer = await readFile(imagePath);
      
      // Convert to tensor
      const image = tf.node.decodeImage(imageBuffer, 3) as tf.Tensor3D;
      
      // Run NSFW detection
      const predictions = await this.model!.classify(image);
      
      // Cleanup tensor
      image.dispose();

      // Convert predictions array to object
      const predictionsObj = {
        drawing: predictions.find(p => p.className === 'Drawing')?.probability || 0,
        hentai: predictions.find(p => p.className === 'Hentai')?.probability || 0,
        neutral: predictions.find(p => p.className === 'Neutral')?.probability || 0,
        porn: predictions.find(p => p.className === 'Porn')?.probability || 0,
        sexy: predictions.find(p => p.className === 'Sexy')?.probability || 0,
      };

      // Calculate NSFW score (0-1)
      const nsfwScore = predictionsObj.porn + (predictionsObj.sexy * 0.5) + (predictionsObj.hentai * 0.7);

      // Determine content rating
      const contentRating = this.calculateContentRating(predictionsObj);

      this.logger.debug(`NSFW Detection for ${imagePath}:`, {
        contentRating,
        score: nsfwScore.toFixed(3),
        predictions: Object.entries(predictionsObj).map(([k, v]) => `${k}:${(v * 100).toFixed(1)}%`).join(', '),
      });

      return {
        contentRating,
        score: nsfwScore,
        predictions: predictionsObj,
      };
    } catch (error) {
      this.logger.error(`NSFW detection failed for ${imagePath}:`, error);
      throw error;
    }
  }

  /**
   * Detect NSFW content from image buffer
   * 
   * @param imageBuffer - Image buffer
   * @returns NSFW detection result with content rating
   */
  async detectFromBuffer(imageBuffer: Buffer): Promise<NSFWDetectionResult> {
    try {
      // Load model if not loaded
      await this.loadModel();

      // Convert to tensor
      const image = tf.node.decodeImage(imageBuffer, 3) as tf.Tensor3D;
      
      // Run NSFW detection
      const predictions = await this.model!.classify(image);
      
      // Cleanup tensor
      image.dispose();

      // Convert predictions array to object
      const predictionsObj = {
        drawing: predictions.find(p => p.className === 'Drawing')?.probability || 0,
        hentai: predictions.find(p => p.className === 'Hentai')?.probability || 0,
        neutral: predictions.find(p => p.className === 'Neutral')?.probability || 0,
        porn: predictions.find(p => p.className === 'Porn')?.probability || 0,
        sexy: predictions.find(p => p.className === 'Sexy')?.probability || 0,
      };

      // Calculate NSFW score
      const nsfwScore = predictionsObj.porn + (predictionsObj.sexy * 0.5) + (predictionsObj.hentai * 0.7);

      // Determine content rating
      const contentRating = this.calculateContentRating(predictionsObj);

      return {
        contentRating,
        score: nsfwScore,
        predictions: predictionsObj,
      };
    } catch (error) {
      this.logger.error('NSFW detection failed:', error);
      throw error;
    }
  }

  /**
   * Calculate content rating based on predictions
   */
  private calculateContentRating(predictions: {
    drawing: number;
    hentai: number;
    neutral: number;
    porn: number;
    sexy: number;
  }): ContentRating {
    // EXPLICIT: High porn or hentai
    if (predictions.porn > 0.6 || predictions.hentai > 0.7) {
      return ContentRating.EXPLICIT;
    }

    // QUESTIONABLE: Moderate sexy/porn/hentai
    if (
      predictions.sexy > 0.5 ||
      predictions.porn > 0.3 ||
      predictions.hentai > 0.4
    ) {
      return ContentRating.QUESTIONABLE;
    }

    // SAFE: High neutral/drawing, low everything else
    if (
      predictions.neutral > 0.7 ||
      predictions.drawing > 0.7
    ) {
      return ContentRating.SAFE;
    }

    // Default: QUESTIONABLE (be cautious)
    return ContentRating.QUESTIONABLE;
  }

  /**
   * Check if model is loaded
   */
  isModelLoaded(): boolean {
    return this.model !== null;
  }
}
