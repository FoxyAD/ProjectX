/**
 * Apply Creator DTO
 * 
 * Application: Data transfer object for creator application
 */

import { IsString, IsOptional, MinLength, MaxLength, IsUrl, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApplyCreatorDto {
  @ApiProperty({
    description: 'Creator display name / Channel name',
    example: 'Amazing Creator',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  displayName: string;

  @ApiProperty({
    description: 'Brief description about yourself and your content',
    example: 'Professional content creator specializing in...',
  })
  @IsString()
  @MinLength(50)
  @MaxLength(500)
  bio: string;

  @ApiPropertyOptional({
    description: 'Social media links (comma-separated)',
    example: 'https://twitter.com/creator,https://instagram.com/creator',
  })
  @IsOptional()
  @IsString()
  socialLinks?: string;

  @ApiPropertyOptional({
    description: 'Portfolio or website URL',
    example: 'https://mycreatorsite.com',
  })
  @IsOptional()
  @IsUrl()
  websiteUrl?: string;

  @ApiProperty({
    description: 'Content category/niche',
    example: 'Entertainment',
  })
  @IsString()
  contentCategory: string;

  @ApiProperty({
    description: 'Acceptance of creator terms and conditions',
    example: true,
  })
  @IsBoolean()
  acceptTerms: boolean;

  @ApiProperty({
    description: 'Acceptance of monetization agreement',
    example: true,
  })
  @IsBoolean()
  acceptMonetization: boolean;
}
