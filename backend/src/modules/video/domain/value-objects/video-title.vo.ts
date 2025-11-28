/**
 * Video Title Value Object
 * 
 * DDD: Video title with validation
 * - Validates length
 * - Sanitizes input
 * - Immutable
 * 
 * Reference: INDEX.md Section 1 - VideoTitle example
 */

import { ValueObject } from '@shared/domain/value-object';

interface VideoTitleProps {
  value: string;
}

export class VideoTitle extends ValueObject<VideoTitleProps> {
  private static readonly MIN_LENGTH = 3;
  private static readonly MAX_LENGTH = 200;

  private constructor(props: VideoTitleProps) {
    super(props);
  }

  public static create(title: string): VideoTitle {
    const trimmed = title.trim();

    if (!trimmed || trimmed.length < this.MIN_LENGTH) {
      throw new Error(`Video title must be at least ${this.MIN_LENGTH} characters long`);
    }

    if (trimmed.length > this.MAX_LENGTH) {
      throw new Error(`Video title cannot exceed ${this.MAX_LENGTH} characters`);
    }

    return new VideoTitle({ value: trimmed });
  }

  get value(): string {
    return this.props.value;
  }

  public toString(): string {
    return this.value;
  }
}
