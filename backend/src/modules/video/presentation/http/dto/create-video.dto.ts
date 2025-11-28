/**
 * Create Video DTO
 * 
 * Presentation Layer: Input validation for video creation
 * Reference: INDEX.md Section 6 - Presentation DTOs
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength, IsOptional, IsArray, IsEnum, IsUUID } from 'class-validator';

export class CreateVideoDto {
  @ApiProperty({
    example: 'Amazing Video Title',
    description: 'Video title (3-200 characters)',
    minLength: 3,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(200)
  title!: string;

  @ApiProperty({
    example: 'This is a detailed description of the video content.',
    description: 'Video description',
  })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiPropertyOptional({
    example: ['dbe4e41e-124b-469a-a001-bf86ec9c8e14'],
    description: 'Array of category IDs',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  categoryIds?: string[];

  @ApiPropertyOptional({
    example: ['tag-uuid-1', 'tag-uuid-2'],
    description: 'Array of tag IDs',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  tagIds?: string[];

  @ApiPropertyOptional({
    example: 'hardcore',
    description: 'Content rating: softcore, hardcore, fetish',
    enum: ['softcore', 'hardcore', 'fetish'],
  })
  @IsOptional()
  @IsString()
  @IsEnum(['softcore', 'hardcore', 'fetish'])
  contentRating?: string;

  @ApiPropertyOptional({
    example: 'public',
    description: 'Privacy setting: public, private, unlisted',
    enum: ['public', 'private', 'unlisted'],
  })
  @IsOptional()
  @IsString()
  @IsEnum(['public', 'private', 'unlisted'])
  privacy?: string;

  @ApiPropertyOptional({
    example: '18',
    description: 'Age restriction: 18, 21',
    enum: ['18', '21'],
  })
  @IsOptional()
  @IsString()
  @IsEnum(['18', '21'])
  ageRestriction?: string;
}
