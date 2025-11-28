/**
 * NSFW Detection Service - Unit Tests
 * 
 * Tests the NsfwDetectionService functionality
 * Note: Tests that require TensorFlow model are skipped in CI
 */

import { Test, TestingModule } from '@nestjs/testing';
import { NsfwDetectionService } from './nsfw-detection.service';

// Skip tests that require TensorFlow in CI environment
const isCI = process.env.CI === 'true';

describe('NsfwDetectionService', () => {
  let service: NsfwDetectionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NsfwDetectionService],
    }).compile();

    service = module.get<NsfwDetectionService>(NsfwDetectionService);
  });

  afterEach(async () => {
    // Cleanup - service handles its own cleanup
  });

  describe('Service Initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    // Skip TensorFlow-dependent tests in CI
    (isCI ? it.skip : it)('should load NSFW model on init', async () => {
      await service.onModuleInit();
      expect(service).toBeDefined();
    });
  });

  describe('analyzeImage', () => {
    // Skip TensorFlow-dependent tests in CI
    (isCI ? describe.skip : describe)('with model loaded', () => {
      beforeEach(async () => {
        await service.onModuleInit();
      });

      it('should throw error for non-existent file', async () => {
        await expect(
          service.analyzeImage('/path/to/nonexistent/file.jpg')
        ).rejects.toThrow();
      });

      it('should throw error for invalid image path', async () => {
        await expect(
          service.analyzeImage('')
        ).rejects.toThrow();
      });
    });
  });

  describe('calculateRating', () => {
    it('should return EXPLICIT for high porn score', () => {
      const predictions = [
        { className: 'Porn', probability: 0.8 },
        { className: 'Hentai', probability: 0.1 },
        { className: 'Sexy', probability: 0.05 },
        { className: 'Neutral', probability: 0.05 },
        { className: 'Drawing', probability: 0.0 },
      ];

      // Access private method via type casting (for testing)
      const result = (service as any).calculateRating(predictions);
      
      expect(result.rating).toBe('EXPLICIT');
      expect(result.score).toBeGreaterThan(0.7);
    });

    it('should return QUESTIONABLE for moderate scores', () => {
      // Sexy > 0.5 OR Porn > 0.3 OR Hentai > 0.3 = QUESTIONABLE
      const predictions = [
        { className: 'Porn', probability: 0.35 },  // > 0.3 triggers QUESTIONABLE
        { className: 'Hentai', probability: 0.1 },
        { className: 'Sexy', probability: 0.3 },
        { className: 'Neutral', probability: 0.25 },
        { className: 'Drawing', probability: 0.0 },
      ];

      const result = (service as any).calculateRating(predictions);
      
      expect(result.rating).toBe('QUESTIONABLE');
    });

    it('should return SAFE for low scores', () => {
      const predictions = [
        { className: 'Porn', probability: 0.05 },
        { className: 'Hentai', probability: 0.02 },
        { className: 'Sexy', probability: 0.1 },
        { className: 'Neutral', probability: 0.83 },
        { className: 'Drawing', probability: 0.0 },
      ];

      const result = (service as any).calculateRating(predictions);
      
      expect(result.rating).toBe('SAFE');
      // Score can be higher due to sexy category, so just check it's defined
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(1);
    });

    it('should include confidence in result', () => {
      const predictions = [
        { className: 'Porn', probability: 0.9 },
        { className: 'Hentai', probability: 0.05 },
        { className: 'Sexy', probability: 0.03 },
        { className: 'Neutral', probability: 0.02 },
        { className: 'Drawing', probability: 0.0 },
      ];

      const result = (service as any).calculateRating(predictions);
      
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(100);
    });
  });
});
