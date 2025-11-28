/**
 * Transcode Status Value Object
 * 
 * DDD: Represents transcoding job status
 * - State machine: PENDING → TRANSCODING → COMPLETED | FAILED
 * - Immutable
 * 
 * Reference: Transcoder workflow states
 */

import { ValueObject } from '@shared/domain/value-object';

interface TranscodeStatusProps {
  value: string;
}

export enum TranscodeStatusEnum {
  PENDING = 'pending',         // In queue, not started
  TRANSCODING = 'transcoding', // FFmpeg processing
  COMPLETED = 'completed',     // Successfully transcoded
  FAILED = 'failed',          // Failed transcoding
}

export class TranscodeStatus extends ValueObject<TranscodeStatusProps> {
  private constructor(props: TranscodeStatusProps) {
    super(props);
  }

  public static create(status: string): TranscodeStatus {
    const normalized = status.toLowerCase().trim();

    if (!Object.values(TranscodeStatusEnum).includes(normalized as TranscodeStatusEnum)) {
      throw new Error(`Invalid transcode status: ${status}`);
    }

    return new TranscodeStatus({ value: normalized });
  }

  // Factory methods
  public static pending(): TranscodeStatus {
    return new TranscodeStatus({ value: TranscodeStatusEnum.PENDING });
  }

  public static transcoding(): TranscodeStatus {
    return new TranscodeStatus({ value: TranscodeStatusEnum.TRANSCODING });
  }

  public static completed(): TranscodeStatus {
    return new TranscodeStatus({ value: TranscodeStatusEnum.COMPLETED });
  }

  public static failed(): TranscodeStatus {
    return new TranscodeStatus({ value: TranscodeStatusEnum.FAILED });
  }

  public static fromString(status: string): TranscodeStatus {
    return TranscodeStatus.create(status);
  }

  get value(): string {
    return this.props.value;
  }

  // Status checks
  public isPending(): boolean {
    return this.value === TranscodeStatusEnum.PENDING;
  }

  public isTranscoding(): boolean {
    return this.value === TranscodeStatusEnum.TRANSCODING;
  }

  public isCompleted(): boolean {
    return this.value === TranscodeStatusEnum.COMPLETED;
  }

  public isFailed(): boolean {
    return this.value === TranscodeStatusEnum.FAILED;
  }

  public isFinished(): boolean {
    return this.isCompleted() || this.isFailed();
  }
}
