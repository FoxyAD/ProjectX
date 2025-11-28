/**
 * Video ID Value Object
 * 
 * DDD: Identity for Video aggregate
 * - UUID format
 * - Immutable
 * - Validates format
 * 
 * Reference: INDEX.md Section 1 - Video Context
 */

import { ValueObject } from '@shared/domain/value-object';
import { v4 as uuidv4, validate as uuidValidate } from 'uuid';

interface VideoIdProps {
  value: string;
}

export class VideoId extends ValueObject<VideoIdProps> {
  private constructor(props: VideoIdProps) {
    super(props);
  }

  public static generate(): VideoId {
    return new VideoId({ value: uuidv4() });
  }

  public static fromString(id: string): VideoId {
    if (!uuidValidate(id)) {
      throw new Error(`Invalid Video ID format: ${id}`);
    }
    return new VideoId({ value: id });
  }

  get value(): string {
    return this.props.value;
  }

  public toString(): string {
    return this.value;
  }
}
