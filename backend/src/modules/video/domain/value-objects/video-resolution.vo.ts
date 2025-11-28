/**
 * VideoResolution Value Object
 * 
 * DDD: Represents video resolution quality
 * - Valid resolutions: 360p, 480p, 720p, 1080p, 4K
 * - Business rule: Only specific resolutions allowed
 */

import { ValueObject } from '@shared/domain/value-object';

export type VideoResolutionValue = '360p' | '480p' | '720p' | '1080p' | '4K';

export class VideoResolution extends ValueObject<{ value: VideoResolutionValue }> {
  private static readonly VALID_RESOLUTIONS: VideoResolutionValue[] = [
    '360p',
    '480p',
    '720p',
    '1080p',
    '4K',
  ];

  private constructor(value: VideoResolutionValue) {
    super({ value });
  }

  static create(value: string): VideoResolution {
    if (!this.VALID_RESOLUTIONS.includes(value as VideoResolutionValue)) {
      throw new Error(
        `Invalid video resolution: ${value}. Must be one of: ${this.VALID_RESOLUTIONS.join(', ')}`
      );
    }

    return new VideoResolution(value as VideoResolutionValue);
  }

  getValue(): VideoResolutionValue {
    return this.props.value;
  }

  /**
   * Check if resolution is HD or higher (720p+)
   */
  isHD(): boolean {
    return ['720p', '1080p', '4K'].includes(this.props.value);
  }

  /**
   * Check if resolution is Full HD or higher (1080p+)
   */
  isFullHD(): boolean {
    return ['1080p', '4K'].includes(this.props.value);
  }

  /**
   * Check if resolution is 4K
   */
  is4K(): boolean {
    return this.props.value === '4K';
  }

  /**
   * Get numeric height for comparison
   */
  getNumericHeight(): number {
    switch (this.props.value) {
      case '360p':
        return 360;
      case '480p':
        return 480;
      case '720p':
        return 720;
      case '1080p':
        return 1080;
      case '4K':
        return 2160;
      default:
        return 0;
    }
  }
}
