/**
 * Add To Favorites Handler - Unit Tests
 * 
 * Tests the AddToFavoritesHandler command handler
 * Reference: CODING_STANDARDS.md - Testing section
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { AddToFavoritesHandler } from './add-to-favorites.handler';
import { AddToFavoritesCommand } from './add-to-favorites.command';
import { IFavoriteRepository, FAVORITE_REPOSITORY } from '../../../domain/repositories/favorite.repository.interface';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../../video/domain/repositories/video.repository.interface';

describe('AddToFavoritesHandler', () => {
  let handler: AddToFavoritesHandler;
  let mockFavoriteRepository: jest.Mocked<IFavoriteRepository>;
  let mockVideoRepository: jest.Mocked<IVideoRepository>;

  beforeEach(async () => {
    mockFavoriteRepository = {
      findByUserAndVideo: jest.fn(),
      save: jest.fn(),
      findByUserWithVideos: jest.fn(),
      delete: jest.fn(),
    } as any;

    mockVideoRepository = {
      findById: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AddToFavoritesHandler,
        {
          provide: FAVORITE_REPOSITORY,
          useValue: mockFavoriteRepository,
        },
        {
          provide: VIDEO_REPOSITORY,
          useValue: mockVideoRepository,
        },
      ],
    }).compile();

    handler = module.get<AddToFavoritesHandler>(AddToFavoritesHandler);
  });

  describe('execute', () => {
    const userId = 'user-123';
    const videoId = 'video-456';

    it('should throw NotFoundException when video does not exist', async () => {
      const command = new AddToFavoritesCommand(userId, videoId);
      mockVideoRepository.findById.mockResolvedValue(null);

      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when video already in favorites', async () => {
      const command = new AddToFavoritesCommand(userId, videoId);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockFavoriteRepository.findByUserAndVideo.mockResolvedValue({ id: 'fav-1' } as any);

      await expect(handler.execute(command)).rejects.toThrow(ConflictException);
    });

    it('should successfully add video to favorites', async () => {
      const command = new AddToFavoritesCommand(userId, videoId);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockFavoriteRepository.findByUserAndVideo.mockResolvedValue(null);
      mockFavoriteRepository.save.mockResolvedValue(undefined);

      await handler.execute(command);

      expect(mockVideoRepository.findById).toHaveBeenCalled();
      expect(mockFavoriteRepository.findByUserAndVideo).toHaveBeenCalledWith(userId, videoId);
      expect(mockFavoriteRepository.save).toHaveBeenCalled();
    });
  });
});
