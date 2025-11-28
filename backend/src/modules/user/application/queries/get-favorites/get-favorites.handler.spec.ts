/**
 * Get Favorites Handler - Unit Tests
 * 
 * Tests the GetFavoritesHandler query handler
 * Reference: CODING_STANDARDS.md - Testing section
 */

import { Test, TestingModule } from '@nestjs/testing';
import { GetFavoritesHandler } from './get-favorites.handler';
import { GetFavoritesQuery } from './get-favorites.query';
import { IFavoriteRepository, FAVORITE_REPOSITORY } from '../../../domain/repositories/favorite.repository.interface';

describe('GetFavoritesHandler', () => {
  let handler: GetFavoritesHandler;
  let mockFavoriteRepository: jest.Mocked<IFavoriteRepository>;

  beforeEach(async () => {
    mockFavoriteRepository = {
      findByUserWithVideos: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetFavoritesHandler,
        {
          provide: FAVORITE_REPOSITORY,
          useValue: mockFavoriteRepository,
        },
      ],
    }).compile();

    handler = module.get<GetFavoritesHandler>(GetFavoritesHandler);
  });

  describe('execute', () => {
    it('should return empty array when user has no favorites', async () => {
      const query = new GetFavoritesQuery('user-123', 1, 20);
      
      mockFavoriteRepository.findByUserWithVideos.mockResolvedValue({
        items: [],
        total: 0,
      });

      const result = await handler.execute(query);

      expect(result.items).toEqual([]);
      expect(result.total).toBe(0);
    });

    it('should return favorites with videos', async () => {
      const query = new GetFavoritesQuery('user-123', 1, 20);
      
      const mockFavorites = {
        items: [
          {
            id: 'fav-1',
            userId: 'user-123',
            videoId: 'video-1',
            video: {
              id: 'video-1',
              title: 'Test Video',
              thumbnailUrl: 'https://example.com/thumb.jpg',
            },
          },
        ],
        total: 1,
      };

      mockFavoriteRepository.findByUserWithVideos.mockResolvedValue(mockFavorites);

      const result = await handler.execute(query);

      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.items[0].video.title).toBe('Test Video');
    });

    it('should apply pagination correctly', async () => {
      const query = new GetFavoritesQuery('user-123', 2, 10);
      
      mockFavoriteRepository.findByUserWithVideos.mockResolvedValue({
        items: [],
        total: 15,
      });

      await handler.execute(query);

      expect(mockFavoriteRepository.findByUserWithVideos).toHaveBeenCalledWith(
        'user-123',
        10, // limit
        10  // offset (page 2 * limit 10 - 10)
      );
    });
  });
});
