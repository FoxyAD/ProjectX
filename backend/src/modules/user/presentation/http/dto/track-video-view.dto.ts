/**
 * Track Video View DTO
 * 
 * Presentation Layer: Input validation for tracking video views
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUUID, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class TrackVideoViewDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Video ID to track',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  videoId!: string;

  @ApiProperty({
    example: 45,
    description: 'Current playback progress in percentage (0-100)',
    minimum: 0,
    maximum: 100,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  progress?: number;
}
