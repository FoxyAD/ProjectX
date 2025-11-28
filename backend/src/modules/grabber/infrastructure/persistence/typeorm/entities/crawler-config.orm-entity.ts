/**
 * Crawler Config ORM Entity
 * 
 * TypeORM entity for crawler_configs table
 */

import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('crawler_configs')
export class CrawlerConfigOrmEntity {
  @PrimaryColumn()
  id: string;

  @Column()
  site: string;

  @Column()
  status: string;

  @Column({ name: 'category_url' })
  categoryUrl: string;

  @Column({ name: 'local_category_id', nullable: true })
  localCategoryId?: string;

  @Column({ name: 'max_videos_per_run', type: 'int' })
  maxVideosPerRun: number;

  @Column({ name: 'cron_schedule' })
  cronSchedule: string;

  @Column({ name: 'last_crawled_at', type: 'timestamp', nullable: true })
  lastCrawledAt?: Date;

  @Column({ name: 'next_crawl_at', type: 'timestamp', nullable: true })
  nextCrawlAt?: Date;

  @Column({ name: 'total_videos_grabbed', type: 'int', default: 0 })
  totalVideosGrabbed: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
