/**
 * Video Entity (Aggregate Root)
 * 
 * DDD: Core business entity for Video bounded context
 * - Aggregate Root (entry point to Video aggregate)
 * - Encapsulates business logic for video lifecycle
 * - Emits domain events
 * - No infrastructure dependencies
 * 
 * Reference: INDEX.md Section 1 - Video Entity example (lines 340-404)
 * Reference: 01-MASTER-PLAN.md - Video Context (Week 5-6)
 */

import { AggregateRoot } from '@shared/domain/aggregate-root';
import { VideoId } from '../value-objects/video-id.vo';
import { VideoTitle } from '../value-objects/video-title.vo';
import { VideoStatus } from '../value-objects/video-status.vo';
import { VideoResolution } from '../value-objects/video-resolution.vo';
import { VideoCreatedEvent } from '../events/video-created.event';
import { VideoReadyEvent } from '../events/video-ready.event';

interface VideoProps {
  title: VideoTitle;
  description: string;
  status: VideoStatus;
  duration: number | null;
  resolution: VideoResolution | null;
  hlsUrl: string | null;
  thumbnailUrl: string | null;
  viewsCount: number;
  uploadedBy: string; // User ID
  createdAt: Date;
  updatedAt: Date;
  // Intro/Outro detection
  introStart: number | null;
  introEnd: number | null;
  outroStart: number | null;
  introOutroDetectedAt: Date | null;
}

export class Video extends AggregateRoot<VideoId> {
  private _title: VideoTitle;
  private _description: string;
  private _status: VideoStatus;
  private _duration: number | null;
  private _resolution: VideoResolution | null;
  private _hlsUrl: string | null;
  private _thumbnailUrl: string | null;
  private _viewsCount: number;
  private _uploadedBy: string;
  private _createdAt: Date;
  private _updatedAt: Date;
  // Intro/Outro detection
  private _introStart: number | null;
  private _introEnd: number | null;
  private _outroStart: number | null;
  private _introOutroDetectedAt: Date | null;

  private constructor(id: VideoId, props: VideoProps) {
    super(id);
    this._title = props.title;
    this._description = props.description;
    this._status = props.status;
    this._duration = props.duration;
    this._resolution = props.resolution;
    this._hlsUrl = props.hlsUrl;
    this._thumbnailUrl = props.thumbnailUrl;
    this._viewsCount = props.viewsCount;
    this._uploadedBy = props.uploadedBy;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
    this._introStart = props.introStart;
    this._introEnd = props.introEnd;
    this._outroStart = props.outroStart;
    this._introOutroDetectedAt = props.introOutroDetectedAt;
  }

  /**
   * Factory method: Create new video (for upload)
   * Emits VideoCreatedEvent
   */
  public static create(
    title: string,
    description: string,
    uploadedBy: string,
  ): Video {
    const videoId = VideoId.generate();
    const videoTitle = VideoTitle.create(title);
    const status = VideoStatus.processing();
    const now = new Date();

    const video = new Video(videoId, {
      title: videoTitle,
      description,
      status,
      duration: null,
      resolution: null,
      hlsUrl: null,
      thumbnailUrl: null,
      viewsCount: 0,
      uploadedBy,
      createdAt: now,
      updatedAt: now,
      introStart: null,
      introEnd: null,
      outroStart: null,
      introOutroDetectedAt: null,
    });

    // Emit domain event
    video.addDomainEvent(
      new VideoCreatedEvent(
        videoId.value,
        title,
        uploadedBy,
        now,
      ),
    );

    return video;
  }

  /**
   * Factory method: Restore video from database
   * Does NOT emit events (already exists)
   */
  public static restore(
    id: string,
    title: string,
    description: string,
    status: string,
    duration: number | null,
    resolution: string | null,
    hlsUrl: string | null,
    thumbnailUrl: string | null,
    viewsCount: number,
    uploadedBy: string,
    createdAt: Date,
    updatedAt: Date,
    introStart: number | null = null,
    introEnd: number | null = null,
    outroStart: number | null = null,
    introOutroDetectedAt: Date | null = null,
  ): Video {
    const videoId = VideoId.fromString(id);
    const videoTitle = VideoTitle.create(title);
    const videoStatus = VideoStatus.fromString(status);
    const videoResolution = resolution ? VideoResolution.create(resolution) : null;

    return new Video(videoId, {
      title: videoTitle,
      description,
      status: videoStatus,
      duration,
      resolution: videoResolution,
      hlsUrl,
      thumbnailUrl,
      viewsCount,
      uploadedBy,
      createdAt,
      updatedAt,
      introStart,
      introEnd,
      outroStart,
      introOutroDetectedAt,
    });
  }

  /**
   * Business logic: Mark video as ready after processing
   * Reference: INDEX.md lines 382-391
   */
  public markAsReady(
    hlsUrl: string,
    duration: number,
    resolution: string,
    thumbnailUrl?: string,
  ): void {
    if (!this._status.isProcessing()) {
      throw new Error('Can only mark processing videos as ready');
    }

    this._status = VideoStatus.ready();
    this._hlsUrl = hlsUrl;
    this._duration = duration;
    this._resolution = VideoResolution.create(resolution);
    if (thumbnailUrl) {
      this._thumbnailUrl = thumbnailUrl;
    }
    this._updatedAt = new Date();

    this.addDomainEvent(
      new VideoReadyEvent(this.id.value, hlsUrl, new Date()),
    );
  }

  /**
   * Business logic: Mark video processing as failed
   */
  public markAsFailed(): void {
    if (!this._status.isProcessing()) {
      throw new Error('Can only mark processing videos as failed');
    }

    this._status = VideoStatus.failed();
    this._updatedAt = new Date();
  }

  /**
   * Business logic: Increment view count
   * Reference: INDEX.md lines 393-398
   */
  public incrementViews(): void {
    if (!this._status.isReady()) {
      throw new Error('Cannot increment views on non-ready video');
    }
    this._viewsCount += 1;
    this._updatedAt = new Date();
  }

  /**
   * Business logic: Update video metadata
   */
  public updateMetadata(title: string, description: string): void {
    this._title = VideoTitle.create(title);
    this._description = description;
    this._updatedAt = new Date();
  }

  /**
   * Business logic: Set intro/outro timestamps after detection
   */
  public setIntroOutro(
    introStart: number | null,
    introEnd: number | null,
    outroStart: number | null,
  ): void {
    this._introStart = introStart;
    this._introEnd = introEnd;
    this._outroStart = outroStart;
    this._introOutroDetectedAt = new Date();
    this._updatedAt = new Date();
  }

  // Getters (no setters - encapsulation)
  get title(): VideoTitle {
    return this._title;
  }

  get description(): string {
    return this._description;
  }

  get status(): VideoStatus {
    return this._status;
  }

  get duration(): number | null {
    return this._duration;
  }

  get resolution(): VideoResolution | null {
    return this._resolution;
  }

  get hlsUrl(): string | null {
    return this._hlsUrl;
  }

  get thumbnailUrl(): string | null {
    return this._thumbnailUrl;
  }

  get viewsCount(): number {
    return this._viewsCount;
  }

  get uploadedBy(): string {
    return this._uploadedBy;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get introStart(): number | null {
    return this._introStart;
  }

  get introEnd(): number | null {
    return this._introEnd;
  }

  get outroStart(): number | null {
    return this._outroStart;
  }

  get introOutroDetectedAt(): Date | null {
    return this._introOutroDetectedAt;
  }
}
