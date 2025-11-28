/**
 * Video Hash Service - Unit Tests
 * 
 * Tests the VideoHashService functionality
 */

import { Test, TestingModule } from '@nestjs/testing';
import { VideoHashService } from './video-hash.service';

describe('VideoHashService', () => {
  let service: VideoHashService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [VideoHashService],
    }).compile();

    service = module.get<VideoHashService>(VideoHashService);
  });

  describe('Service Initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });
  });

  describe('compareHashes', () => {
    it('should return 0 for identical hashes', () => {
      const hash1 = 'abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890';
      const hash2 = 'abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890';
      
      const distance = service.compareHashes(hash1, hash2);
      
      expect(distance).toBe(0);
    });

    it('should return correct hamming distance for different hashes', () => {
      const hash1 = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
      const hash2 = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
      
      const distance = service.compareHashes(hash1, hash2);
      
      expect(distance).toBe(64); // All characters different
    });

    it('should return correct distance for partially different hashes', () => {
      const hash1 = '0000000000000000000000000000000000000000000000000000000000000000';
      const hash2 = '0000011111000000000000000000000000000000000000000000000000000000';
      
      const distance = service.compareHashes(hash1, hash2);
      
      expect(distance).toBe(5); // 5 '1' characters different
    });

    it('should throw error for hashes of different lengths', () => {
      const hash1 = 'abcdef';
      const hash2 = 'abcdef1234';
      
      expect(() => service.compareHashes(hash1, hash2)).toThrow('Hashes must be same length');
    });
  });

  describe('areSimilar', () => {
    it('should return true for identical hashes', () => {
      const hash1 = 'abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890';
      const hash2 = 'abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890';
      
      const result = service.areSimilar(hash1, hash2);
      
      expect(result).toBe(true);
    });

    it('should return true for hashes within threshold', () => {
      const hash1 = '0000000000000000000000000000000000000000000000000000000000000000';
      const hash2 = '0000011111000000000000000000000000000000000000000000000000000000';
      
      const result = service.areSimilar(hash1, hash2, 5);
      
      expect(result).toBe(true); // 5 differences, threshold = 5
    });

    it('should return false for hashes exceeding threshold', () => {
      const hash1 = '0000000000000000000000000000000000000000000000000000000000000000';
      const hash2 = '0000011111000000000000000000000000000000000000000000000000000000';
      
      const result = service.areSimilar(hash1, hash2, 4);
      
      expect(result).toBe(false); // 5 differences, threshold = 4
    });

    it('should use default threshold of 5', () => {
      const hash1 = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
      const hash2 = 'aaaaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
      
      const result = service.areSimilar(hash1, hash2); // Default threshold = 5
      
      expect(result).toBe(true);
    });
  });

  describe('generateHash', () => {
    it('should throw error for non-existent file', async () => {
      await expect(
        service.generateHash('/path/to/nonexistent/file.mp4')
      ).rejects.toThrow();
    });

    it('should throw error for empty path', async () => {
      await expect(
        service.generateHash('')
      ).rejects.toThrow();
    });

    // Note: To test actual hash generation, you would need test video fixtures
    // For now, we test the error cases
  });
});
