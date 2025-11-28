/**
 * Video Status Value Object
 * 
 * DDD: Video processing status
 * - PROCESSING: Video is being transcoded
 * - READY: Video is ready for playback
 * - FAILED: Video processing failed
 * - Immutable
 * 
 * Reference: INDEX.md Section 1 - VideoStatus example (lines 413-458)
 */

import { ValueObject } from '@shared/domain/value-object';

enum VideoStatusEnum {
  PROCESSING = 'processing',
  READY = 'ready',
  FAILED = 'failed',
}

export class VideoStatus extends ValueObject<{ value: VideoStatusEnum }> {
  private constructor(value: VideoStatusEnum) {
    super({ value });
  }

  public static processing(): VideoStatus {
    return new VideoStatus(VideoStatusEnum.PROCESSING);
  }

  public static ready(): VideoStatus {
    return new VideoStatus(VideoStatusEnum.READY);
  }

  public static failed(): VideoStatus {
    return new VideoStatus(VideoStatusEnum.FAILED);
  }

  public static fromString(status: string): VideoStatus {
    const lowerStatus = status.toLowerCase();
    
    // Map string to enum
    const statusMap: Record<string, VideoStatusEnum> = {
      'processing': VideoStatusEnum.PROCESSING,
      'ready': VideoStatusEnum.READY,
      'failed': VideoStatusEnum.FAILED,
    };

    const enumValue = statusMap[lowerStatus];
    if (!enumValue) {
      throw new Error(`Invalid video status: ${status}`);
    }
    
    return new VideoStatus(enumValue);
  }

  public isProcessing(): boolean {
    return this.props.value === VideoStatusEnum.PROCESSING;
  }

  public isReady(): boolean {
    return this.props.value === VideoStatusEnum.READY;
  }

  public isFailed(): boolean {
    return this.props.value === VideoStatusEnum.FAILED;
  }

  get value(): string {
    return this.props.value;
  }

  public toString(): string {
    return this.value;
  }
}
