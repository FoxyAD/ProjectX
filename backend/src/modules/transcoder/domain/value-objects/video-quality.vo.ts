/**
 * Video Quality Value Object
 * 
 * DDD: Represents HLS video quality levels
 * - Supports: 360p, 480p, 720p, 1080p
 * - Immutable
 * 
 * Reference: ADR-006 - HLS for Video Streaming
 */

import { ValueObject } from '@shared/domain/value-object';

interface VideoQualityProps {
  value: string;
  resolution: string;
  bitrate: number; // kbps
}

export enum QualityLevel {
  Q360 = '360p',
  Q480 = '480p',
  Q720 = '720p',
  Q1080 = '1080p',
}

export class VideoQuality extends ValueObject<VideoQualityProps> {
  private constructor(props: VideoQualityProps) {
    super(props);
  }

  public static create360p(): VideoQuality {
    return new VideoQuality({
      value: QualityLevel.Q360,
      resolution: '640x360',
      bitrate: 800,
    });
  }

  public static create480p(): VideoQuality {
    return new VideoQuality({
      value: QualityLevel.Q480,
      resolution: '854x480',
      bitrate: 1400,
    });
  }

  public static create720p(): VideoQuality {
    return new VideoQuality({
      value: QualityLevel.Q720,
      resolution: '1280x720',
      bitrate: 2800,
    });
  }

  public static create1080p(): VideoQuality {
    return new VideoQuality({
      value: QualityLevel.Q1080,
      resolution: '1920x1080',
      bitrate: 5000,
    });
  }

  public static fromString(quality: string): VideoQuality {
    switch (quality.toLowerCase()) {
      case '360p':
        return VideoQuality.create360p();
      case '480p':
        return VideoQuality.create480p();
      case '720p':
        return VideoQuality.create720p();
      case '1080p':
        return VideoQuality.create1080p();
      default:
        throw new Error(`Invalid quality: ${quality}`);
    }
  }

  public static getAllQualities(): VideoQuality[] {
    return [
      VideoQuality.create360p(),
      VideoQuality.create480p(),
      VideoQuality.create720p(),
      VideoQuality.create1080p(),
    ];
  }

  get value(): string {
    return this.props.value;
  }

  get resolution(): string {
    return this.props.resolution;
  }

  get bitrate(): number {
    return this.props.bitrate;
  }
}
