/**
 * Create Comment Handler - Unit Tests
 * 
 * Tests the CreateCommentHandler command handler
 * Reference: CODING_STANDARDS.md - Testing section
 */

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { CreateCommentHandler } from './create-comment.handler';
import { CreateCommentCommand } from './create-comment.command';
import { ICommentRepository, COMMENT_REPOSITORY } from '../../../domain/repositories/comment.repository.interface';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../../video/domain/repositories/video.repository.interface';

describe('CreateCommentHandler', () => {
  let handler: CreateCommentHandler;
  let mockCommentRepository: jest.Mocked<ICommentRepository>;
  let mockVideoRepository: jest.Mocked<IVideoRepository>;

  beforeEach(async () => {
    mockCommentRepository = {
      save: jest.fn(),
      findById: jest.fn(),
    } as any;

    mockVideoRepository = {
      findById: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateCommentHandler,
        {
          provide: COMMENT_REPOSITORY,
          useValue: mockCommentRepository,
        },
        {
          provide: VIDEO_REPOSITORY,
          useValue: mockVideoRepository,
        },
      ],
    }).compile();

    handler = module.get<CreateCommentHandler>(CreateCommentHandler);
  });

  describe('execute', () => {
    const userId = 'user-123';
    const videoId = 'video-456';
    const content = 'This is a test comment';

    it('should throw NotFoundException when video does not exist', async () => {
      const command = new CreateCommentCommand(userId, videoId, content);
      mockVideoRepository.findById.mockResolvedValue(null);

      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    });

    it('should successfully create a comment', async () => {
      const command = new CreateCommentCommand(userId, videoId, content);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockCommentRepository.save.mockResolvedValue(undefined);

      const result = await handler.execute(command);

      expect(mockCommentRepository.save).toHaveBeenCalled();
      expect(result).toHaveProperty('id');
    });

    it('should create a reply to another comment', async () => {
      const parentId = 'parent-comment-123';
      const command = new CreateCommentCommand(userId, videoId, content, parentId);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockCommentRepository.findById.mockResolvedValue({ id: parentId } as any);
      mockCommentRepository.save.mockResolvedValue(undefined);

      const result = await handler.execute(command);

      expect(mockCommentRepository.findById).toHaveBeenCalledWith(parentId);
      expect(result).toHaveProperty('id');
    });

    it('should throw NotFoundException when parent comment does not exist', async () => {
      const parentId = 'non-existent-parent';
      const command = new CreateCommentCommand(userId, videoId, content, parentId);
      
      mockVideoRepository.findById.mockResolvedValue({ id: { value: videoId } } as any);
      mockCommentRepository.findById.mockResolvedValue(null);

      await expect(handler.execute(command)).rejects.toThrow(NotFoundException);
    });
  });
});
