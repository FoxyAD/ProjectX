/**
 * GrabJob Entity (Aggregate Root)
 * 
 * DDD: Represents a video grab job
 * - Factory methods: create, restore
 * - Business logic: status transitions, error handling
 * - Domain events: GrabJobCreatedEvent, GrabJobCompletedEvent, GrabJobFailedEvent
 * 
 * Reference: DDD patterns - Aggregate Root
 */

import { AggregateRoot } from '@shared/domain/aggregate-root';
import { GrabJobId } from '../value-objects/grab-job-id.vo';
import { SourceUrl, VideoSource } from '../value-objects/source-url.vo';
import { GrabStatus } from '../value-objects/grab-status.vo';

interface GrabJobProps {
  sourceUrl: SourceUrl;
  status: GrabStatus;
  videoId?: string;
  source: VideoSource;
  title?: string;
  duration?: number;
  downloadedPath?: string;
  errorMessage?: string;
  attempts: number;
  maxAttempts: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export class GrabJob extends AggregateRoot<GrabJobId> {
  private _sourceUrl: SourceUrl;
  private _status: GrabStatus;
  private _videoId?: string;
  private readonly _source: VideoSource;
  private _title?: string;
  private _duration?: number;
  private _downloadedPath?: string;
  private _errorMessage?: string;
  private _attempts: number;
  private readonly _maxAttempts: number;
  private readonly _createdBy: string;
  private readonly _createdAt: Date;
  private _updatedAt: Date;
  private _completedAt?: Date;

  private constructor(id: GrabJobId, props: GrabJobProps) {
    super(id);
    this._sourceUrl = props.sourceUrl;
    this._status = props.status;
    this._videoId = props.videoId;
    this._source = props.source;
    this._title = props.title;
    this._duration = props.duration;
    this._downloadedPath = props.downloadedPath;
    this._errorMessage = props.errorMessage;
    this._attempts = props.attempts;
    this._maxAttempts = props.maxAttempts;
    this._createdBy = props.createdBy;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
    this._completedAt = props.completedAt;
  }

  /**
   * Create new grab job
   */
  public static create(
    sourceUrl: string,
    createdBy: string,
    id?: GrabJobId,
  ): GrabJob {
    const urlVO = SourceUrl.create(sourceUrl);
    const source = urlVO.getSource();
    const jobId = id || GrabJobId.create();

    const grabJob = new GrabJob(jobId, {
      sourceUrl: urlVO,
      status: GrabStatus.pending(),
      source,
      attempts: 0,
      maxAttempts: 3,
      createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Domain event: GrabJobCreated
    // Will be published by repository
    
    return grabJob;
  }

  /**
   * Restore from database
   */
  public static restore(
    id: string,
    sourceUrl: string,
    status: string,
    videoId: string | undefined,
    source: VideoSource,
    title: string | undefined,
    duration: number | undefined,
    downloadedPath: string | undefined,
    errorMessage: string | undefined,
    attempts: number,
    maxAttempts: number,
    createdBy: string,
    createdAt: Date,
    updatedAt: Date,
    completedAt: Date | undefined,
  ): GrabJob {
    return new GrabJob(GrabJobId.fromString(id), {
      sourceUrl: SourceUrl.create(sourceUrl),
      status: GrabStatus.fromString(status),
      videoId,
      source,
      title,
      duration,
      downloadedPath,
      errorMessage,
      attempts,
      maxAttempts,
      createdBy,
      createdAt,
      updatedAt,
      completedAt,
    });
  }

  // ========== Business Logic ==========

  /**
   * Start downloading
   */
  public startDownload(): void {
    if (!this._status.isPending()) {
      throw new Error('Can only start download from PENDING status');
    }

    this._status = GrabStatus.downloading();
    this._attempts += 1;
    this._updatedAt = new Date();
  }

  /**
   * Mark download complete, move to processing
   */
  public downloadComplete(downloadedPath: string, title?: string, duration?: number): void {
    if (!this._status.isDownloading()) {
      throw new Error('Can only complete download from DOWNLOADING status');
    }

    this._status = GrabStatus.processing();
    this._downloadedPath = downloadedPath;
    this._title = title;
    this._duration = duration;
    this._updatedAt = new Date();
  }

  /**
   * Mark job as completed (video created)
   */
  public markAsCompleted(videoId: string): void {
    if (!this._status.isProcessing()) {
      throw new Error('Can only complete from PROCESSING status');
    }

    this._status = GrabStatus.completed();
    this._videoId = videoId;
    this._completedAt = new Date();
    this._updatedAt = new Date();
  }

  /**
   * Mark job as failed
   */
  public markAsFailed(errorMessage: string): void {
    this._status = GrabStatus.failed();
    this._errorMessage = errorMessage;
    this._updatedAt = new Date();
  }

  /**
   * Check if can retry
   */
  public canRetry(): boolean {
    return this._status.isFailed() && this._attempts < this._maxAttempts;
  }

  /**
   * Retry failed job
   */
  public retry(): void {
    if (!this.canRetry()) {
      throw new Error(`Cannot retry: max attempts (${this._maxAttempts}) reached`);
    }

    this._status = GrabStatus.pending();
    this._errorMessage = undefined;
    this._updatedAt = new Date();
  }

  /**
   * Force retry - resets attempts counter (for manual retry from UI)
   */
  public forceRetry(): void {
    if (!this._status.isFailed()) {
      throw new Error('Can only force retry failed jobs');
    }

    this._status = GrabStatus.pending();
    this._attempts = 0; // Reset attempts
    this._errorMessage = undefined;
    this._updatedAt = new Date();
  }

  // ========== Getters ==========

  get sourceUrl(): SourceUrl {
    return this._sourceUrl;
  }

  get status(): GrabStatus {
    return this._status;
  }

  get videoId(): string | undefined {
    return this._videoId;
  }

  get source(): VideoSource {
    return this._source;
  }

  get title(): string | undefined {
    return this._title;
  }

  get duration(): number | undefined {
    return this._duration;
  }

  get downloadedPath(): string | undefined {
    return this._downloadedPath;
  }

  get errorMessage(): string | undefined {
    return this._errorMessage;
  }

  get attempts(): number {
    return this._attempts;
  }

  get maxAttempts(): number {
    return this._maxAttempts;
  }

  get createdBy(): string {
    return this._createdBy;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get completedAt(): Date | undefined {
    return this._completedAt;
  }
}
