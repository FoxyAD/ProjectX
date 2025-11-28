/**
 * Add To History Handler - Unit Tests
 * 
 * Tests the AddToHistoryHandler command handler
 * Reference: CODING_STANDARDS.md - Testing section
 */

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AddToHistoryHandler } from './add-to-history.handler';
import { AddToHistoryCommand } from './add-to-history.command';
import { IWatchHistoryRepository, WATCH_HISTORY_REPOSITORY } from '../../../domain/repositories/watch-history.repository.interface';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../../video/domain/repositories/video.repository.interface';

describe('AddToHistoryHandler', () => {
  let handler: AddToHistoryHandler;
  let mockHistoryRepository: jest.Mocked<IWatchHistoryRepository>;
  let mockVideoRepository: jest.Mocked<IVideoRepository>;

  beforeEach(async () => {
    mockHistoryRepository = {
      findByUserAndVideo: jest.fn(),
      save: jest.fn(),
      updateProgress: jest.fn(),
    } as any;

    mockVideoRepository = {
      findById: jest.fn(),
      incrementViews: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AddToHistoryHandler,
        {
          provide: WATCH_HISTORY_REPOSITORY,
          useValue: mockHistoryRepository,
        },
        {
          provide: VIDEO_REPOSITORY,
          useValue: mockVideoRepository,
        },
      ],
    }).compile();

    handler = module.get<AddToHistoryHandler>(AddToHistoryHandler);
  });

  describe('execute', () => {
    const userId = 'user-123';
    const videoId = 'video-456';
    const progress = 120; // seconds

    it('should throw NotFoundException when video does not exist', async () => {
      const command = new AddToHistoryCommand(userId, videoId, progress);
      mockVideoRepository.findById.mockResolvedValue(null);

      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    });

    it('should create new history entry when not exists', async () => {
      const command = new AddToHistoryCommand(userId, videoId, progress);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockHistoryRepository.findByUserAndVideo.mockResolvedValue(null);
      mockHistoryRepository.save.mockResolvedValue(undefined);
      mockVideoRepository.incrementViews.mockResolvedValue(undefined);

      await handler.execute(command);

      expect(mockHistoryRepository.save).toHaveBeenCalled();
      expect(mockVideoRepository.incrementViews).toHaveBeenCalledWith(videoId);
    });

    it('should update existing history entry', async () => {
      const command = new AddToHistoryCommand(userId, videoId, progress);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockHistoryRepository.findByUserAndVideo.mockResolvedValue({ 
        id: 'history-1',
        progress: 60 
      } as any);
      mockHistoryRepository.updateProgress.mockResolvedValue(undefined);

      await handler.execute(command);

      expect(mockHistoryRepository.updateProgress).toHaveBeenCalledWith('history-1', progress);
    });
  });
});
