/**
 * Video Entity Unit Tests
 * 
 * TDD: Tests written BEFORE implementation
 * Tests business logic in domain layer
 * 
 * Reference: QUICK-START.md - "Tests BEFORE code (TDD, nu după)"
 * Reference: INDEX.md Section 1 - Video Entity behavior
 */

import { Video } from './video.entity';
import { VideoCreatedEvent } from '../events/video-created.event';
import { VideoReadyEvent } from '../events/video-ready.event';

describe('Video Entity', () => {
  describe('create()', () => {
    it('should create a video with valid data', () => {
      const video = Video.create(
        'Test Video Title',
        'Test video description',
        'user-123',
      );

      expect(video).toBeDefined();
      expect(video.id).toBeDefined();
      expect(video.title.value).toBe('Test Video Title');
      expect(video.description).toBe('Test video description');
      expect(video.status.isProcessing()).toBe(true);
      expect(video.uploadedBy).toBe('user-123');
      expect(video.viewsCount).toBe(0);
      expect(video.duration).toBeNull();
      expect(video.hlsUrl).toBeNull();
    });

    it('should emit VideoCreatedEvent on creation', () => {
      const video = Video.create(
        'Test Video',
        'Description',
        'user-123',
      );

      expect(video.domainEvents).toHaveLength(1);
      expect(video.domainEvents[0]).toBeInstanceOf(VideoCreatedEvent);
      
      const event = video.domainEvents[0] as VideoCreatedEvent;
      expect(event.videoId).toBe(video.id.value);
      expect(event.title).toBe('Test Video');
      expect(event.uploadedBy).toBe('user-123');
    });

    it('should throw error for invalid title (too short)', () => {
      expect(() => {
        Video.create('ab', 'Description', 'user-123');
      }).toThrow('Video title must be at least 3 characters long');
    });

    it('should throw error for invalid title (too long)', () => {
      const longTitle = 'a'.repeat(201);
      expect(() => {
        Video.create(longTitle, 'Description', 'user-123');
      }).toThrow('Video title cannot exceed 200 characters');
    });

    it('should throw error for empty title', () => {
      expect(() => {
        Video.create('   ', 'Description', 'user-123');
      }).toThrow('Video title must be at least 3 characters long');
    });
  });

  describe('restore()', () => {
    it('should restore video from database data', () => {
      const createdAt = new Date('2025-01-01');
      const updatedAt = new Date('2025-01-02');

      const video = Video.restore(
        '550e8400-e29b-41d4-a716-446655440000',
        'Restored Video',
        'Description',
        'ready',
        120,
        '1080p',
        'https://cdn.example.com/video.m3u8',
        'https://cdn.example.com/thumb.jpg',
        100,
        'user-123',
        createdAt,
        updatedAt,
      );

      expect(video.id.value).toBe('550e8400-e29b-41d4-a716-446655440000');
      expect(video.title.value).toBe('Restored Video');
      expect(video.description).toBe('Description');
      expect(video.status.isReady()).toBe(true);
      expect(video.duration).toBe(120);
      expect(video.hlsUrl).toBe('https://cdn.example.com/video.m3u8');
      expect(video.thumbnailUrl).toBe('https://cdn.example.com/thumb.jpg');
      expect(video.viewsCount).toBe(100);
      expect(video.uploadedBy).toBe('user-123');
      expect(video.createdAt).toEqual(createdAt);
      expect(video.updatedAt).toEqual(updatedAt);
    });

    it('should not emit events when restoring', () => {
      const video = Video.restore(
        '550e8400-e29b-41d4-a716-446655440000',
        'Restored Video',
        'Description',
        'ready',
        120,
        '1080p',
        'https://cdn.example.com/video.m3u8',
        null,
        0,
        'user-123',
        new Date(),
        new Date(),
      );

      expect(video.domainEvents).toHaveLength(0);
    });
  });

  describe('markAsReady()', () => {
    it('should mark processing video as ready', () => {
      const video = Video.create('Test Video', 'Description', 'user-123');
      
      video.markAsReady('https://cdn.example.com/video.m3u8', 120, '1080p', 'https://cdn.example.com/thumb.jpg');

      expect(video.status.isReady()).toBe(true);
      expect(video.hlsUrl).toBe('https://cdn.example.com/video.m3u8');
      expect(video.duration).toBe(120);
      expect(video.thumbnailUrl).toBe('https://cdn.example.com/thumb.jpg');
    });

    it('should emit VideoReadyEvent when marked as ready', () => {
      const video = Video.create('Test Video', 'Description', 'user-123');
      video.clearEvents(); // Clear creation event

      video.markAsReady('https://cdn.example.com/video.m3u8', 120, '1080p');

      expect(video.domainEvents).toHaveLength(1);
      expect(video.domainEvents[0]).toBeInstanceOf(VideoReadyEvent);
      
      const event = video.domainEvents[0] as VideoReadyEvent;
      expect(event.videoId).toBe(video.id.value);
      expect(event.hlsUrl).toBe('https://cdn.example.com/video.m3u8');
    });

    it('should throw error if video is not processing', () => {
      const video = Video.create('Test Video', 'Description', 'user-123');
      video.markAsReady('https://cdn.example.com/video.m3u8', 120, '1080p');

      expect(() => {
        video.markAsReady('https://cdn.example.com/other.m3u8', 120, '720p');
      }).toThrow('Can only mark processing videos as ready');
    });

    it('should allow marking ready without thumbnail', () => {
      const video = Video.create('Test Video', 'Description', 'user-123');
      
      video.markAsReady('https://cdn.example.com/video.m3u8', 120, '1080p');

      expect(video.status.isReady()).toBe(true);
      expect(video.thumbnailUrl).toBeNull();
    });
  });

  describe('markAsFailed()', () => {
    it('should mark processing video as failed', () => {
      const video = Video.create('Test Video', 'Description', 'user-123');
      
      video.markAsFailed();

      expect(video.status.isFailed()).toBe(true);
    });

    it('should throw error if video is not processing', () => {
      const video = Video.create('Test Video', 'Description', 'user-123');
      video.markAsReady('https://cdn.example.com/video.m3u8', 120, '1080p');

      expect(() => {
        video.markAsFailed();
      }).toThrow('Can only mark processing videos as failed');
    });
  });

  describe('incrementViews()', () => {
    it('should increment view count for ready video', () => {
      const video = Video.create('Test Video', 'Description', 'user-123');
      video.markAsReady('https://cdn.example.com/video.m3u8', 120, '1080p');

      expect(video.viewsCount).toBe(0);
      
      video.incrementViews();
      expect(video.viewsCount).toBe(1);
      
      video.incrementViews();
      expect(video.viewsCount).toBe(2);
    });

    it('should throw error for non-ready video', () => {
      const video = Video.create('Test Video', 'Description', 'user-123');

      expect(() => {
        video.incrementViews();
      }).toThrow('Cannot increment views on non-ready video');
    });
  });

  describe('updateMetadata()', () => {
    it('should update title and description', () => {
      const video = Video.create('Original Title', 'Original Description', 'user-123');
      
      video.updateMetadata('Updated Title', 'Updated Description');

      expect(video.title.value).toBe('Updated Title');
      expect(video.description).toBe('Updated Description');
    });

    it('should throw error for invalid updated title', () => {
      const video = Video.create('Original Title', 'Description', 'user-123');

      expect(() => {
        video.updateMetadata('ab', 'New Description');
      }).toThrow('Video title must be at least 3 characters long');
    });
  });

  describe('equals()', () => {
    it('should be equal for same ID', () => {
      const video1 = Video.create('Video 1', 'Description', 'user-123');
      const video2 = Video.restore(
        video1.id.value,
        'Different Title',
        'Different Description',
        'ready',
        120,
        '1080p',
        'https://cdn.example.com/video.m3u8',
        null,
        100,
        'user-456',
        new Date(),
        new Date(),
      );

      expect(video1.equals(video2)).toBe(true);
    });

    it('should not be equal for different IDs', () => {
      const video1 = Video.create('Video 1', 'Description 1', 'user-123');
      const video2 = Video.create('Video 2', 'Description 2', 'user-123');

      expect(video1.equals(video2)).toBe(false);
    });
  });
});
