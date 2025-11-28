/**
 * Reject Creator Application DTO
 * 
 * SECURITY: Input validation for admin reject action
 */

import { IsString, IsUUID, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RejectCreatorApplicationDto {
  @ApiProperty({
    description: 'Admin user ID performing the rejection',
    example: '3de4fa2c-94af-4d1a-b638-87ee528962d3',
  })
  @IsString()
  @IsUUID()
  adminId: string;

  @ApiPropertyOptional({
    description: 'Reason for rejection',
    example: 'Application does not meet our content guidelines',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
