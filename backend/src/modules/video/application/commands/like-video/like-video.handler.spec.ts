/**
 * Like Video Handler - Unit Tests
 * 
 * Tests the LikeVideoHandler command handler
 * Reference: CODING_STANDARDS.md - Testing section
 */

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { LikeVideoHandler } from './like-video.handler';
import { LikeVideoCommand } from './like-video.command';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../domain/repositories/video.repository.interface';
import { IVideoLikeRepository, VIDEO_LIKE_REPOSITORY } from '../../../domain/repositories/video-like.repository.interface';

describe('LikeVideoHandler', () => {
  let handler: LikeVideoHandler;
  let mockVideoRepository: jest.Mocked<IVideoRepository>;
  let mockVideoLikeRepository: jest.Mocked<IVideoLikeRepository>;

  beforeEach(async () => {
    mockVideoRepository = {
      findById: jest.fn(),
      incrementLikes: jest.fn(),
    } as any;

    mockVideoLikeRepository = {
      findByUserAndVideo: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LikeVideoHandler,
        {
          provide: VIDEO_REPOSITORY,
          useValue: mockVideoRepository,
        },
        {
          provide: VIDEO_LIKE_REPOSITORY,
          useValue: mockVideoLikeRepository,
        },
      ],
    }).compile();

    handler = module.get<LikeVideoHandler>(LikeVideoHandler);
  });

  describe('execute', () => {
    const userId = 'user-123';
    const videoId = 'video-456';

    it('should throw NotFoundException when video does not exist', async () => {
      const command = new LikeVideoCommand(userId, videoId);
      mockVideoRepository.findById.mockResolvedValue(null);

      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when already liked', async () => {
      const command = new LikeVideoCommand(userId, videoId);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockVideoLikeRepository.findByUserAndVideo.mockResolvedValue({ 
        id: 'like-1',
        isLike: true 
      } as any);

      await expect(handler.execute(command)).rejects.toThrow(ConflictException);
    });

    it('should successfully like a video', async () => {
      const command = new LikeVideoCommand(userId, videoId);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockVideoLikeRepository.findByUserAndVideo.mockResolvedValue(null);
      mockVideoLikeRepository.save.mockResolvedValue(undefined);
      mockVideoRepository.incrementLikes.mockResolvedValue(undefined);

      await handler.execute(command);

      expect(mockVideoLikeRepository.save).toHaveBeenCalled();
      expect(mockVideoRepository.incrementLikes).toHaveBeenCalledWith(videoId);
    });

    it('should convert dislike to like', async () => {
      const command = new LikeVideoCommand(userId, videoId);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockVideoLikeRepository.findByUserAndVideo.mockResolvedValue({ 
        id: 'like-1',
        isLike: false // was a dislike
      } as any);
      mockVideoLikeRepository.save.mockResolvedValue(undefined);
      mockVideoRepository.incrementLikes.mockResolvedValue(undefined);

      await handler.execute(command);

      expect(mockVideoLikeRepository.save).toHaveBeenCalled();
    });
  });
});
