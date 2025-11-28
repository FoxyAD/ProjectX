/**
 * Create Crawler Config DTO
 * 
 * Validation using class-validator (CODING_STANDARDS.md)
 */

import { IsString, IsEnum, IsOptional, IsInt, Min, Max, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CrawlSite } from '../../../domain/entities/crawler-config.entity';

export class CreateCrawlerConfigDto {
  @ApiProperty({
    enum: CrawlSite,
    description: 'Video site to crawl',
    example: 'pornhub',
  })
  @IsEnum(CrawlSite)
  site: CrawlSite;

  @ApiProperty({
    description: 'URL of category page to crawl',
    example: 'https://pornhub.com/categories/milf',
  })
  @IsUrl()
  @IsString()
  categoryUrl: string;

  @ApiProperty({
    description: 'Maximum videos to grab per run',
    example: 50,
    required: false,
    minimum: 1,
    maximum: 200,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(200)
  maxVideosPerRun?: number;

  @ApiProperty({
    description: 'Cron schedule expression',
    example: '0 */6 * * *',
    required: false,
  })
  @IsOptional()
  @IsString()
  cronSchedule?: string;

  @ApiProperty({
    description: 'Local category ID to auto-assign',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsOptional()
  @IsString()
  localCategoryId?: string;
}
