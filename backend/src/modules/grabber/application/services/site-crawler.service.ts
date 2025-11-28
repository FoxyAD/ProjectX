/**
 * Site Crawler Service
 * 
 * Crawls video sites and extracts video URLs
 * - Supports: Pornhub, xHamster, xVideos
 * - Extracts video URLs from category pages
 * - Handles pagination
 * - Rate limiting to avoid IP blocks
 */

import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { CrawlSite } from '../../domain/entities/crawler-config.entity';

export interface CrawledVideo {
  url: string;
  title: string;
  externalCategory?: string;
  thumbnailUrl?: string;
}

@Injectable()
export class SiteCrawlerService {
  private readonly logger = new Logger(SiteCrawlerService.name);
  private readonly USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

  /**
   * Crawl category page and extract video URLs
   */
  async crawlCategory(
    site: CrawlSite,
    categoryUrl: string,
    maxVideos: number = 50,
  ): Promise<CrawledVideo[]> {
    this.logger.log(`Crawling ${site}: ${categoryUrl} (max ${maxVideos} videos)`);

    try {
      switch (site) {
        case CrawlSite.PORNHUB:
          return await this.crawlPornhub(categoryUrl, maxVideos);
        case CrawlSite.XHAMSTER:
          return await this.crawlXHamster(categoryUrl, maxVideos);
        case CrawlSite.XVIDEOS:
          return await this.crawlXVideos(categoryUrl, maxVideos);
        default:
          throw new Error(`Unsupported site: ${site}`);
      }
    } catch (error) {
      this.logger.error(`Failed to crawl ${site}:`, error);
      throw error;
    }
  }

  /**
   * Crawl Pornhub category
   */
  private async crawlPornhub(categoryUrl: string, maxVideos: number): Promise<CrawledVideo[]> {
    const videos: CrawledVideo[] = [];
    let page = 1;

    while (videos.length < maxVideos) {
      const pageUrl = `${categoryUrl}${categoryUrl.includes('?') ? '&' : '?'}page=${page}`;
      
      try {
        const html = await this.fetchPage(pageUrl);
        const $ = cheerio.load(html);

        // Pornhub video selector (adjust based on actual HTML structure)
        const videoElements = $('.videoblock, .phimage, li[data-video-vkey]').slice(0, maxVideos - videos.length);

        if (videoElements.length === 0) break; // No more videos

        videoElements.each((_, element) => {
          const $el = $(element);
          const link = $el.find('a').first();
          const videoUrl = link.attr('href');
          const title = link.attr('title') || $el.find('.title').text().trim();
          const thumbnail = $el.find('img').first().attr('data-src') || $el.find('img').first().attr('src');

          if (videoUrl && videoUrl.includes('viewkey=')) {
            const fullUrl = videoUrl.startsWith('http') ? videoUrl : `https://www.pornhub.com${videoUrl}`;
            videos.push({
              url: fullUrl,
              title: title || 'Untitled',
              thumbnailUrl: thumbnail,
            });
          }
        });

        page++;
        
        // Rate limiting: 2 second delay between pages
        await this.delay(2000);

      } catch (error) {
        this.logger.warn(`Failed to fetch page ${page}:`, error);
        break;
      }
    }

    this.logger.log(`✅ Crawled ${videos.length} videos from Pornhub`);
    return videos;
  }

  /**
   * Crawl xHamster category
   */
  private async crawlXHamster(categoryUrl: string, maxVideos: number): Promise<CrawledVideo[]> {
    const videos: CrawledVideo[] = [];
    let page = 1;

    while (videos.length < maxVideos) {
      const pageUrl = `${categoryUrl}${categoryUrl.includes('?') ? '&' : '?'}page=${page}`;
      
      try {
        const html = await this.fetchPage(pageUrl);
        const $ = cheerio.load(html);

        const videoElements = $('.thumb-list__item, .video-thumb').slice(0, maxVideos - videos.length);

        if (videoElements.length === 0) break;

        videoElements.each((_, element) => {
          const $el = $(element);
          const link = $el.find('a').first();
          const videoUrl = link.attr('href');
          const title = link.attr('title') || $el.find('.video-thumb-info__name').text().trim();
          const thumbnail = $el.find('img').first().attr('src');

          if (videoUrl && videoUrl.includes('/videos/')) {
            const fullUrl = videoUrl.startsWith('http') ? videoUrl : `https://xhamster.com${videoUrl}`;
            videos.push({
              url: fullUrl,
              title: title || 'Untitled',
              thumbnailUrl: thumbnail,
            });
          }
        });

        page++;
        await this.delay(2000);

      } catch (error) {
        this.logger.warn(`Failed to fetch page ${page}:`, error);
        break;
      }
    }

    this.logger.log(`✅ Crawled ${videos.length} videos from xHamster`);
    return videos;
  }

  /**
   * Crawl xVideos category
   */
  private async crawlXVideos(categoryUrl: string, maxVideos: number): Promise<CrawledVideo[]> {
    const videos: CrawledVideo[] = [];
    let page = 0;

    while (videos.length < maxVideos) {
      const pageUrl = `${categoryUrl}/${page}`;
      
      try {
        const html = await this.fetchPage(pageUrl);
        const $ = cheerio.load(html);

        const videoElements = $('.thumb-block, #content .thumb').slice(0, maxVideos - videos.length);

        if (videoElements.length === 0) break;

        videoElements.each((_, element) => {
          const $el = $(element);
          const link = $el.find('a').first();
          const videoUrl = link.attr('href');
          const title = link.attr('title') || $el.find('.title').text().trim();
          const thumbnail = $el.find('img').first().attr('data-src') || $el.find('img').first().attr('src');

          if (videoUrl && videoUrl.includes('/video')) {
            const fullUrl = videoUrl.startsWith('http') ? videoUrl : `https://www.xvideos.com${videoUrl}`;
            videos.push({
              url: fullUrl,
              title: title || 'Untitled',
              thumbnailUrl: thumbnail,
            });
          }
        });

        page++;
        await this.delay(2000);

      } catch (error) {
        this.logger.warn(`Failed to fetch page ${page}:`, error);
        break;
      }
    }

    this.logger.log(`✅ Crawled ${videos.length} videos from xVideos`);
    return videos;
  }

  /**
   * Fetch page HTML with headers
   */
  private async fetchPage(url: string): Promise<string> {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': this.USER_AGENT,
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 10000,
    });

    return response.data;
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
