/**
 * Source URL Value Object
 * 
 * DDD: Validates video source URLs
 * - Supports: Pornhub, xHamster, xVideos
 * - URL format validation
 * - Immutable
 * 
 * Reference: README.md - Grabber supports multiple sites
 */

import { ValueObject } from '@shared/domain/value-object';

interface SourceUrlProps {
  value: string;
}

export enum VideoSource {
  PORNHUB = 'pornhub',
  XHAMSTER = 'xhamster',
  XVIDEOS = 'xvideos',
}

export class SourceUrl extends ValueObject<SourceUrlProps> {
  private static readonly PORNHUB_PATTERN = /^https?:\/\/(www\.)?pornhub\.com\/view_video\.php\?viewkey=[\w-]+/;
  private static readonly XHAMSTER_PATTERN = /^https?:\/\/(www\.)?xhamster\.com\/(videos|movies)\/[\w-]+/;
  private static readonly XVIDEOS_PATTERN = /^https?:\/\/(www\.)?xvideos\.com\/video\.?[\w-]+/;

  private constructor(props: SourceUrlProps) {
    super(props);
  }

  public static create(url: string): SourceUrl {
    const trimmed = url.trim();

    if (!trimmed || trimmed.length === 0) {
      throw new Error('Source URL cannot be empty');
    }

    // Validate URL format
    if (!this.isValidUrl(trimmed)) {
      throw new Error('Invalid URL format');
    }

    // Validate supported source
    if (!this.isSupported(trimmed)) {
      throw new Error('Unsupported video source. Supported: Pornhub, xHamster, xVideos');
    }

    return new SourceUrl({ value: trimmed });
  }

  private static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  private static isSupported(url: string): boolean {
    return (
      this.PORNHUB_PATTERN.test(url) ||
      this.XHAMSTER_PATTERN.test(url) ||
      this.XVIDEOS_PATTERN.test(url)
    );
  }

  get value(): string {
    return this.props.value;
  }

  /**
   * Detect video source from URL
   */
  public getSource(): VideoSource {
    if (SourceUrl.PORNHUB_PATTERN.test(this.value)) {
      return VideoSource.PORNHUB;
    }
    if (SourceUrl.XHAMSTER_PATTERN.test(this.value)) {
      return VideoSource.XHAMSTER;
    }
    if (SourceUrl.XVIDEOS_PATTERN.test(this.value)) {
      return VideoSource.XVIDEOS;
    }
    throw new Error('Unknown video source');
  }

  /**
   * Extract video ID from URL
   */
  public getVideoId(): string {
    const url = new URL(this.value);
    const source = this.getSource();

    switch (source) {
      case VideoSource.PORNHUB:
        return url.searchParams.get('viewkey') || '';
      case VideoSource.XHAMSTER:
        const pathParts = url.pathname.split('/');
        return pathParts[pathParts.length - 1];
      case VideoSource.XVIDEOS:
        return url.pathname.replace('/video', '').replace('/', '');
      default:
        throw new Error('Cannot extract video ID');
    }
  }

  public toString(): string {
    return this.value;
  }
}
