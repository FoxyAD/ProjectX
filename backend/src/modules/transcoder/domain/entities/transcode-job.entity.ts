/**
 * TranscodeJob Entity (Aggregate Root)
 * 
 * DDD: Represents a video transcoding job
 * - Factory methods: create, restore
 * - Business logic: status transitions, quality tracking
 * - Domain events: TranscodeJobCreated, TranscodeJobCompleted
 * 
 * Reference: DDD patterns - Aggregate Root
 */

import { AggregateRoot } from '@shared/domain/aggregate-root';
import { TranscodeJobId } from '../value-objects/transcode-job-id.vo';
import { TranscodeStatus } from '../value-objects/transcode-status.vo';
import { VideoQuality } from '../value-objects/video-quality.vo';

interface TranscodeJobProps {
  videoId: string;              // Original video ID
  sourceVideoPath: string;      // Path to source video in storage
  status: TranscodeStatus;
  qualities: string[];          // Requested qualities (360p, 480p, etc.)
  completedQualities: string[]; // Successfully transcoded qualities
  hlsMasterPlaylistUrl?: string; // Final HLS master playlist URL
  thumbnailUrl?: string;        // Generated thumbnail URL
  outputDirectory: string;      // Storage directory for HLS files
  errorMessage?: string;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export class TranscodeJob extends AggregateRoot<TranscodeJobId> {
  private _videoId: string;
  private _sourceVideoPath: string;
  private _status: TranscodeStatus;
  private _qualities: string[];
  private _completedQualities: string[];
  private _hlsMasterPlaylistUrl?: string;
  private _thumbnailUrl?: string;
  private _outputDirectory: string;
  private _errorMessage?: string;
  private _attempts: number;
  private readonly _maxAttempts: number;
  private readonly _createdAt: Date;
  private _updatedAt: Date;
  private _completedAt?: Date;

  private constructor(id: TranscodeJobId, props: TranscodeJobProps) {
    super(id);
    this._videoId = props.videoId;
    this._sourceVideoPath = props.sourceVideoPath;
    this._status = props.status;
    this._qualities = props.qualities;
    this._completedQualities = props.completedQualities;
    this._hlsMasterPlaylistUrl = props.hlsMasterPlaylistUrl;
    this._thumbnailUrl = props.thumbnailUrl;
    this._outputDirectory = props.outputDirectory;
    this._errorMessage = props.errorMessage;
    this._attempts = props.attempts;
    this._maxAttempts = props.maxAttempts;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
    this._completedAt = props.completedAt;
  }

  /**
   * Create new transcode job
   */
  public static create(
    videoId: string,
    sourceVideoPath: string,
    qualities: VideoQuality[],
    outputDirectory: string,
    id?: TranscodeJobId,
  ): TranscodeJob {
    const jobId = id || TranscodeJobId.create();

    return new TranscodeJob(jobId, {
      videoId,
      sourceVideoPath,
      status: TranscodeStatus.pending(),
      qualities: qualities.map(q => q.value),
      completedQualities: [],
      outputDirectory,
      attempts: 0,
      maxAttempts: 3,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Restore from database
   */
  public static restore(
    id: string,
    videoId: string,
    sourceVideoPath: string,
    status: string,
    qualities: string[],
    completedQualities: string[],
    hlsMasterPlaylistUrl: string | undefined,
    thumbnailUrl: string | undefined,
    outputDirectory: string,
    errorMessage: string | undefined,
    attempts: number,
    maxAttempts: number,
    createdAt: Date,
    updatedAt: Date,
    completedAt: Date | undefined,
  ): TranscodeJob {
    return new TranscodeJob(TranscodeJobId.fromString(id), {
      videoId,
      sourceVideoPath,
      status: TranscodeStatus.fromString(status),
      qualities,
      completedQualities,
      hlsMasterPlaylistUrl,
      thumbnailUrl,
      outputDirectory,
      errorMessage,
      attempts,
      maxAttempts,
      createdAt,
      updatedAt,
      completedAt,
    });
  }

  // ========== Business Logic ==========

  /**
   * Start transcoding
   * Allows retry from FAILED status for BullMQ retry mechanism
   */
  public startTranscoding(): void {
    if (!this._status.isPending() && !this._status.isFailed()) {
      throw new Error('Can only start transcoding from PENDING or FAILED status');
    }

    this._status = TranscodeStatus.transcoding();
    this._attempts += 1;
    this._updatedAt = new Date();
  }

  /**
   * Mark quality as completed
   */
  public markQualityCompleted(quality: string): void {
    if (!this._status.isTranscoding()) {
      throw new Error('Can only mark quality completed during TRANSCODING');
    }

    if (!this._completedQualities.includes(quality)) {
      this._completedQualities.push(quality);
      this._updatedAt = new Date();
    }
  }

  /**
   * Mark job as completed
   */
  public markAsCompleted(hlsMasterPlaylistUrl: string, thumbnailUrl?: string): void {
    if (!this._status.isTranscoding()) {
      throw new Error('Can only complete from TRANSCODING status');
    }

    this._status = TranscodeStatus.completed();
    this._hlsMasterPlaylistUrl = hlsMasterPlaylistUrl;
    this._thumbnailUrl = thumbnailUrl;
    this._completedAt = new Date();
    this._updatedAt = new Date();
  }

  /**
   * Mark job as failed
   */
  public markAsFailed(errorMessage: string): void {
    this._status = TranscodeStatus.failed();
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

    this._status = TranscodeStatus.pending();
    this._errorMessage = undefined;
    this._completedQualities = [];
    this._updatedAt = new Date();
  }

  // ========== Getters ==========

  get videoId(): string {
    return this._videoId;
  }

  get sourceVideoPath(): string {
    return this._sourceVideoPath;
  }

  get status(): TranscodeStatus {
    return this._status;
  }

  get qualities(): string[] {
    return [...this._qualities];
  }

  get completedQualities(): string[] {
    return [...this._completedQualities];
  }

  get hlsMasterPlaylistUrl(): string | undefined {
    return this._hlsMasterPlaylistUrl;
  }

  get thumbnailUrl(): string | undefined {
    return this._thumbnailUrl;
  }

  get outputDirectory(): string {
    return this._outputDirectory;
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
