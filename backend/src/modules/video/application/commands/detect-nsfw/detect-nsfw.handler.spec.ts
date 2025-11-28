/**
 * Detect NSFW Handler - Unit Tests
 * 
 * Tests the DetectNSFWHandler command handler
 */

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DetectNSFWHandler } from './detect-nsfw.handler';
import { DetectNSFWCommand } from './detect-nsfw.command';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../domain/repositories/video.repository.interface';
import { NsfwDetectionService } from '../../../domain/services/nsfw-detection.service';
import { Video } from '../../../domain/entities/video.entity';
import { VideoId } from '../../../domain/value-objects/video-id.vo';

// Valid UUID for testing
const TEST_VIDEO_ID = '550e8400-e29b-41d4-a716-446655440000';

describe('DetectNSFWHandler', () => {
  let handler: DetectNSFWHandler;
  let mockVideoRepository: jest.Mocked<IVideoRepository>;
  let mockNsfwService: jest.Mocked<NsfwDetectionService>;

  beforeEach(async () => {
    // Create mock repository
    mockVideoRepository = {
      findById: jest.fn(),
      updateNSFWData: jest.fn(),
      save: jest.fn(),
    } as any;

    // Create mock NSFW service
    mockNsfwService = {
      analyzeImage: jest.fn(),
      onModuleInit: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DetectNSFWHandler,
        {
          provide: VIDEO_REPOSITORY,
          useValue: mockVideoRepository,
        },
        {
          provide: NsfwDetectionService,
          useValue: mockNsfwService,
        },
      ],
    }).compile();

    handler = module.get<DetectNSFWHandler>(DetectNSFWHandler);
  });

  describe('execute', () => {
    it('should throw NotFoundException when video not found', async () => {
      const nonExistentId = '550e8400-e29b-41d4-a716-446655440001';  // Valid UUID but doesn't exist
      const command = new DetectNSFWCommand(nonExistentId);
      mockVideoRepository.findById.mockResolvedValue(null);

      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    });

    it('should skip NSFW detection when video has no thumbnail', async () => {
      const command = new DetectNSFWCommand(TEST_VIDEO_ID);
      const mockVideo = {
        id: VideoId.fromString(TEST_VIDEO_ID),
        thumbnailUrl: null,
      } as Video;

      mockVideoRepository.findById.mockResolvedValue(mockVideo);

      // Should complete without error (just skips detection)
      await expect(handler.execute(command)).resolves.toBeUndefined();
      // NSFW service should NOT be called
      expect(mockNsfwService.analyzeImage).not.toHaveBeenCalled();
    });

    it('should successfully detect NSFW for valid video', async () => {
      const command = new DetectNSFWCommand(TEST_VIDEO_ID);
      const mockVideo = {
        id: VideoId.fromString(TEST_VIDEO_ID),
        thumbnailUrl: '/storage/thumbnails/test.jpg',  // Local path format
      } as Video;

      const nsfwResult = {
        rating: 'SAFE' as const,
        score: 0.15,
        confidence: 85,
        predictions: [
          { className: 'Neutral', probability: 0.85 },
          { className: 'Porn', probability: 0.05 },
          { className: 'Sexy', probability: 0.1 },
        ],
      };

      mockVideoRepository.findById.mockResolvedValue(mockVideo);
      mockNsfwService.analyzeImage.mockResolvedValue(nsfwResult);
      mockVideoRepository.updateNSFWData.mockResolvedValue(undefined);

      await handler.execute(command);

      expect(mockVideoRepository.findById).toHaveBeenCalledWith(
        expect.objectContaining({ value: TEST_VIDEO_ID })
      );
      expect(mockNsfwService.analyzeImage).toHaveBeenCalled();
      expect(mockVideoRepository.updateNSFWData).toHaveBeenCalledWith(
        expect.objectContaining({ value: TEST_VIDEO_ID }),
        'SAFE',
        0.15,
        expect.any(Date)
      );
    });

    it('should handle EXPLICIT rating correctly', async () => {
      const command = new DetectNSFWCommand(TEST_VIDEO_ID);
      const mockVideo = {
        id: VideoId.fromString(TEST_VIDEO_ID),
        thumbnailUrl: '/storage/thumbnails/test.jpg',  // Local path format
      } as Video;

      const nsfwResult = {
        rating: 'EXPLICIT' as const,
        score: 0.95,
        confidence: 90,
        predictions: [
          { className: 'Porn', probability: 0.95 },
          { className: 'Neutral', probability: 0.05 },
        ],
      };

      mockVideoRepository.findById.mockResolvedValue(mockVideo);
      mockNsfwService.analyzeImage.mockResolvedValue(nsfwResult);
      mockVideoRepository.updateNSFWData.mockResolvedValue(undefined);

      await handler.execute(command);

      expect(mockVideoRepository.updateNSFWData).toHaveBeenCalledWith(
        expect.anything(),
        'EXPLICIT',
        0.95,
        expect.any(Date)
      );
    });
  });
});
