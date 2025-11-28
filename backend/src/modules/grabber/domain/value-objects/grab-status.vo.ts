/**
 * Grab Status Value Object
 * 
 * DDD: Represents video grab job status
 * - State machine: PENDING → DOWNLOADING → PROCESSING → COMPLETED | FAILED
 * - Immutable
 * 
 * Reference: Grabber workflow states
 */

import { ValueObject } from '@shared/domain/value-object';

interface GrabStatusProps {
  value: string;
}

export enum GrabStatusEnum {
  PENDING = 'pending',           // In queue, not started
  DOWNLOADING = 'downloading',   // yt-dlp downloading video
  PROCESSING = 'processing',     // Post-download processing (metadata, storage)
  COMPLETED = 'completed',       // Successfully grabbed
  FAILED = 'failed',            // Failed at any stage
}

export class GrabStatus extends ValueObject<GrabStatusProps> {
  private constructor(props: GrabStatusProps) {
    super(props);
  }

  public static create(status: string): GrabStatus {
    const normalized = status.toLowerCase().trim();

    if (!Object.values(GrabStatusEnum).includes(normalized as GrabStatusEnum)) {
      throw new Error(`Invalid grab status: ${status}`);
    }

    return new GrabStatus({ value: normalized });
  }

  // Factory methods for each status
  public static pending(): GrabStatus {
    return new GrabStatus({ value: GrabStatusEnum.PENDING });
  }

  public static downloading(): GrabStatus {
    return new GrabStatus({ value: GrabStatusEnum.DOWNLOADING });
  }

  public static processing(): GrabStatus {
    return new GrabStatus({ value: GrabStatusEnum.PROCESSING });
  }

  public static completed(): GrabStatus {
    return new GrabStatus({ value: GrabStatusEnum.COMPLETED });
  }

  public static failed(): GrabStatus {
    return new GrabStatus({ value: GrabStatusEnum.FAILED });
  }

  // Convert from database string
  public static fromString(status: string): GrabStatus {
    return GrabStatus.create(status);
  }

  get value(): string {
    return this.props.value;
  }

  // Status checks
  public isPending(): boolean {
    return this.value === GrabStatusEnum.PENDING;
  }

  public isDownloading(): boolean {
    return this.value === GrabStatusEnum.DOWNLOADING;
  }

  public isProcessing(): boolean {
    return this.value === GrabStatusEnum.PROCESSING;
  }

  public isCompleted(): boolean {
    return this.value === GrabStatusEnum.COMPLETED;
  }

  public isFailed(): boolean {
    return this.value === GrabStatusEnum.FAILED;
  }

  public isFinished(): boolean {
    return this.isCompleted() || this.isFailed();
  }
}
