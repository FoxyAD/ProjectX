/**
 * Get Related Videos DTO
 * 
 * Input validation for related videos endpoint
 * Conforms to SECURITY_PLAN.md - Input Validation (line 81-83)
 */

import { IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetRelatedVideosDto {
  @ApiPropertyOptional({
    description: 'Maximum number of related videos to return',
    minimum: 1,
    maximum: 50,
    default: 12,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(50)
  limit?: number = 12;
}
