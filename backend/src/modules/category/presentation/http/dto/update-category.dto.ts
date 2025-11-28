/**
 * Update Category DTO
 * 
 * Presentation Layer: Input validation for category updates
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, MinLength, MaxLength } from 'class-validator';

export class UpdateCategoryDto {
  @ApiProperty({
    example: 'Amateur',
    description: 'Category name (2-50 characters)',
    minLength: 2,
    maxLength: 50,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name?: string;

  @ApiProperty({
    example: 'Videos featuring amateur content creators',
    description: 'Category description (optional, max 500 characters)',
    maxLength: 500,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({
    example: true,
    description: 'Whether the category is active',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
