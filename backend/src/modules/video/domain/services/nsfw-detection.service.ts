/**
 * NSFW Detection Service
 * 
 * Uses TensorFlow.js + NSFW.js to detect explicit content in images/videos
 * 
 * Content Ratings:
 * - SAFE: No explicit content
 * - QUESTIONABLE: Potentially sensitive content
 * - EXPLICIT: Adult/explicit content
 */

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as nsfw from 'nsfwjs';
import * as tf from '@tensorflow/tfjs-node';
import * as fs from 'fs';
import * as path from 'path';

export type ContentRating = 'SAFE' | 'QUESTIONABLE' | 'EXPLICIT';

export interface NSFWPrediction {
  className: string;
  probability: number;
}

export interface NSFWResult {
  rating: ContentRating;
  score: number; // 0-1, higher = more explicit
  predictions: NSFWPrediction[];
  confidence: number;
}

@Injectable()
export class NsfwDetectionService implements OnModuleInit {
  private readonly logger = new Logger(NsfwDetectionService.name);
  private model: nsfw.NSFWJS | null = null;
  private isModelLoaded = false;

  async onModuleInit() {
    await this.loadModel();
  }

  /**
   * Load NSFW.js model (MobileNetV2)
   * Runs once when module initializes
   */
  private async loadModel(): Promise<void> {
    try {
      this.logger.log('Loading NSFW detection model...');
      
      // Load the model (will download on first run)
      this.model = await nsfw.load();
      this.isModelLoaded = true;
      
      this.logger.log('✅ NSFW detection model loaded successfully');
    } catch (error) {
      this.logger.error('❌ Failed to load NSFW model:', error);
      this.isModelLoaded = false;
    }
  }

  /**
   * Analyze an image file for NSFW content
   * 
   * @param imagePath Absolute path to image file
   * @returns NSFWResult with rating and scores
   */
  async analyzeImage(imagePath: string): Promise<NSFWResult> {
    if (!this.isModelLoaded || !this.model) {
      throw new Error('NSFW model not loaded');
    }

    if (!fs.existsSync(imagePath)) {
      throw new Error(`Image file not found: ${imagePath}`);
    }

    try {
      // Read image as buffer
      const imageBuffer = fs.readFileSync(imagePath);
      
      // Decode image to tensor
      const imageTensor = tf.node.decodeImage(imageBuffer, 3);
      
      // Run prediction
      const predictions = await this.model.classify(imageTensor as tf.Tensor3D);
      
      // Clean up tensor
      imageTensor.dispose();
      
      // Calculate rating based on predictions
      const result = this.calculateRating(predictions);
      
      this.logger.debug(`Image ${path.basename(imagePath)}: ${result.rating} (score: ${result.score.toFixed(2)})`);
      
      return result;
    } catch (error) {
      this.logger.error(`Failed to analyze image ${imagePath}:`, error);
      throw error;
    }
  }

  /**
   * Calculate content rating from NSFW.js predictions
   * 
   * Classes: Drawing, Hentai, Neutral, Porn, Sexy
   * 
   * Logic:
   * - EXPLICIT: Porn > 0.6 OR Hentai > 0.6
   * - QUESTIONABLE: Sexy > 0.5 OR Porn > 0.3 OR Hentai > 0.3
   * - SAFE: Everything else
   */
  private calculateRating(predictions: NSFWPrediction[]): NSFWResult {
    const predMap: Record<string, number> = {};
    predictions.forEach(p => {
      predMap[p.className] = p.probability;
    });

    const porn = predMap['Porn'] || 0;
    const hentai = predMap['Hentai'] || 0;
    const sexy = predMap['Sexy'] || 0;
    const neutral = predMap['Neutral'] || 0;

    // Calculate explicit score (0-1)
    const explicitScore = Math.max(porn, hentai);
    const questionableScore = Math.max(sexy, porn * 0.5, hentai * 0.5);

    // Determine rating
    let rating: ContentRating;
    let score: number;
    let confidence: number;

    if (porn > 0.6 || hentai > 0.6) {
      rating = 'EXPLICIT';
      score = explicitScore;
      confidence = explicitScore;
    } else if (sexy > 0.5 || porn > 0.3 || hentai > 0.3) {
      rating = 'QUESTIONABLE';
      score = questionableScore;
      confidence = Math.max(sexy, porn, hentai);
    } else {
      rating = 'SAFE';
      score = neutral;
      confidence = neutral;
    }

    return {
      rating,
      score,
      confidence,
      predictions: predictions.map(p => ({
        className: p.className,
        probability: p.probability,
      })),
    };
  }

  /**
   * Analyze video thumbnail
   * Videos are analyzed using their thumbnail image
   * 
   * @param thumbnailPath Path to video thumbnail
   * @returns NSFWResult
   */
  async analyzeVideoThumbnail(thumbnailPath: string): Promise<NSFWResult> {
    return this.analyzeImage(thumbnailPath);
  }

  /**
   * Check if model is ready
   */
  isReady(): boolean {
    return this.isModelLoaded;
  }
}
