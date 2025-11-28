/**
 * Get Recent Activity DTO
 * 
 * Input validation for admin activity feed endpoint
 * Conforms to SECURITY_PLAN.md - Input Validation (line 81-83)
 */

import { IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetRecentActivityDto {
  @ApiPropertyOptional({
    description: 'Maximum number of activity items to return',
    minimum: 1,
    maximum: 100,
    default: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}
