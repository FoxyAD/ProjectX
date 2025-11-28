/**
 * Crawler Config Entity
 * 
 * DDD: Configuration for auto-crawling video sites
 * - Which sites to crawl
 * - Which categories to grab
 * - How often to run
 * - Max videos per run
 */

import { AggregateRoot } from '@shared/domain/aggregate-root';

export enum CrawlSite {
  PORNHUB = 'pornhub',
  XHAMSTER = 'xhamster',
  XVIDEOS = 'xvideos',
}

export enum CrawlStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  DISABLED = 'disabled',
}

interface CrawlerConfigProps {
  site: CrawlSite;
  status: CrawlStatus;
  categoryUrl: string; // URL to category page
  localCategoryId?: string; // Map to local category
  maxVideosPerRun: number;
  cronSchedule: string; // Cron expression (e.g., "0 */6 * * *")
  lastCrawledAt?: Date;
  nextCrawlAt?: Date;
  totalVideosGrabbed: number;
  createdAt: Date;
  updatedAt: Date;
}

export class CrawlerConfig extends AggregateRoot<string> {
  private _site: CrawlSite;
  private _status: CrawlStatus;
  private _categoryUrl: string;
  private _localCategoryId?: string;
  private _maxVideosPerRun: number;
  private _cronSchedule: string;
  private _lastCrawledAt?: Date;
  private _nextCrawlAt?: Date;
  private _totalVideosGrabbed: number;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(id: string, props: CrawlerConfigProps) {
    super(id);
    this._site = props.site;
    this._status = props.status;
    this._categoryUrl = props.categoryUrl;
    this._localCategoryId = props.localCategoryId;
    this._maxVideosPerRun = props.maxVideosPerRun;
    this._cronSchedule = props.cronSchedule;
    this._lastCrawledAt = props.lastCrawledAt;
    this._nextCrawlAt = props.nextCrawlAt;
    this._totalVideosGrabbed = props.totalVideosGrabbed;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  public static create(
    site: CrawlSite,
    categoryUrl: string,
    maxVideosPerRun: number = 50,
    cronSchedule: string = '0 */6 * * *', // Every 6 hours
    localCategoryId?: string,
  ): CrawlerConfig {
    const id = `${site}-${Date.now()}`;
    const now = new Date();

    return new CrawlerConfig(id, {
      site,
      status: CrawlStatus.ACTIVE,
      categoryUrl,
      localCategoryId,
      maxVideosPerRun,
      cronSchedule,
      lastCrawledAt: undefined,
      nextCrawlAt: undefined,
      totalVideosGrabbed: 0,
      createdAt: now,
      updatedAt: now,
    });
  }

  public static restore(
    id: string,
    site: CrawlSite,
    status: CrawlStatus,
    categoryUrl: string,
    localCategoryId: string | undefined,
    maxVideosPerRun: number,
    cronSchedule: string,
    lastCrawledAt: Date | undefined,
    nextCrawlAt: Date | undefined,
    totalVideosGrabbed: number,
    createdAt: Date,
    updatedAt: Date,
  ): CrawlerConfig {
    return new CrawlerConfig(id, {
      site,
      status,
      categoryUrl,
      localCategoryId,
      maxVideosPerRun,
      cronSchedule,
      lastCrawledAt,
      nextCrawlAt,
      totalVideosGrabbed,
      createdAt,
      updatedAt,
    });
  }

  // Business logic
  public pause(): void {
    this._status = CrawlStatus.PAUSED;
    this._updatedAt = new Date();
  }

  public resume(): void {
    this._status = CrawlStatus.ACTIVE;
    this._updatedAt = new Date();
  }

  public disable(): void {
    this._status = CrawlStatus.DISABLED;
    this._updatedAt = new Date();
  }

  public markAsCrawled(videosGrabbed: number): void {
    this._lastCrawledAt = new Date();
    this._totalVideosGrabbed += videosGrabbed;
    this._updatedAt = new Date();
  }

  public setNextCrawl(nextDate: Date): void {
    this._nextCrawlAt = nextDate;
    this._updatedAt = new Date();
  }

  public updateSchedule(cronSchedule: string): void {
    this._cronSchedule = cronSchedule;
    this._updatedAt = new Date();
  }

  // Getters
  get site(): CrawlSite { return this._site; }
  get status(): CrawlStatus { return this._status; }
  get categoryUrl(): string { return this._categoryUrl; }
  get localCategoryId(): string | undefined { return this._localCategoryId; }
  get maxVideosPerRun(): number { return this._maxVideosPerRun; }
  get cronSchedule(): string { return this._cronSchedule; }
  get lastCrawledAt(): Date | undefined { return this._lastCrawledAt; }
  get nextCrawlAt(): Date | undefined { return this._nextCrawlAt; }
  get totalVideosGrabbed(): number { return this._totalVideosGrabbed; }
  get createdAt(): Date { return this._createdAt; }
  get updatedAt(): Date { return this._updatedAt; }
}
