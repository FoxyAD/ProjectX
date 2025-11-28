/**
 * Detect Intro/Outro Handler
 * 
 * Analyzes video to detect intro and outro segments
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { DetectIntroOutroCommand } from './detect-intro-outro.command';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../domain/repositories/video.repository.interface';
import { SceneAnalysisService } from '../../../infrastructure/analysis/scene-analysis.service';
import { VideoId } from '../../../domain/value-objects/video-id.vo';
import { StorageService } from '../../../../storage/application/services/storage.service';
import * as fs from 'fs';
import * as path from 'path';

@CommandHandler(DetectIntroOutroCommand)
export class DetectIntroOutroHandler implements ICommandHandler<DetectIntroOutroCommand> {
  private readonly logger = new Logger(DetectIntroOutroHandler.name);

  constructor(
    @Inject(VIDEO_REPOSITORY)
    private readonly videoRepository: IVideoRepository,
    private readonly sceneAnalysisService: SceneAnalysisService,
    private readonly storageService: StorageService,
  ) {}

  async execute(command: DetectIntroOutroCommand): Promise<void> {
    const { videoId } = command;

    try {
      this.logger.log(`Starting intro/outro detection for video: ${videoId}`);

      // Find video
      const video = await this.videoRepository.findById(VideoId.fromString(videoId));
      if (!video) {
        throw new NotFoundException(`Video not found: ${videoId}`);
      }

      // Get video path - use provided path (from command) or fall back to hlsUrl
      // For detection before transcoding, we use the original storage path
      // For detection after transcoding, we use the HLS URL
      const videoPath = command.videoPath || video.hlsUrl;
      
      if (!videoPath) {
        throw new BadRequestException(`Video not yet processed or path not available: ${videoId}`);
      }
      
      this.logger.log(`Detecting intro/outro using path: ${videoPath}`);

      // Check if video file exists locally
      if (!fs.existsSync(videoPath)) {
        this.logger.log(`📥 Video not found locally, downloading from storage...`);
        
        // Extract storage path (remove /app/storage/ prefix if present)
        let storagePath = videoPath;
        if (videoPath.startsWith('/app/storage/')) {
          storagePath = videoPath.replace('/app/storage/', '');
        } else if (videoPath.startsWith('/storage/')) {
          storagePath = videoPath.replace('/storage/', '');
        }
        
        // Ensure directory exists
        const directory = path.dirname(videoPath);
        if (!fs.existsSync(directory)) {
          fs.mkdirSync(directory, { recursive: true });
        }
        
        // Download file from storage
        const buffer = await this.storageService.downloadFile(storagePath);
        fs.writeFileSync(videoPath, buffer);
        
        const fileSizeMB = (buffer.length / 1024 / 1024).toFixed(2);
        this.logger.log(`✅ Downloaded ${fileSizeMB}MB to ${videoPath}`);
      } else {
        this.logger.log(`✅ Video already available locally: ${videoPath}`);
      }

      // Run scene analysis
      const result = await this.sceneAnalysisService.detectIntroOutro(videoPath);

      this.logger.log(`Detection complete for ${videoId}:`, {
        introEnd: result.introEnd,
        outroStart: result.outroStart,
        confidence: result.confidence,
      });

      // Update video with detection results using domain method
      video.setIntroOutro(
        result.introStart,
        result.introEnd,
        result.outroStart,
      );

      await this.videoRepository.save(video);

      this.logger.log(`Successfully saved intro/outro data for video: ${videoId}`);
    } catch (error) {
      this.logger.error(`Intro/outro detection failed for ${videoId}:`, error);
      throw error;
    }
  }
}
