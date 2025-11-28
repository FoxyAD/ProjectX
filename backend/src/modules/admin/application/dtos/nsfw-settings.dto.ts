/**
 * NSFW Settings DTO
 * 
 * Application: Data transfer object for NSFW detection configuration
 */

import { IsBoolean, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class NSFWSettingsDto {
  @ApiProperty({
    description: 'Enable/disable NSFW detection',
    example: true,
  })
  @IsBoolean()
  enabled: boolean;

  @ApiProperty({
    description: 'Detection threshold (0.0 - 1.0)',
    example: 0.6,
  })
  @IsNumber()
  @Min(0)
  @Max(1)
  threshold: number;

  @ApiProperty({
    description: 'Automatically flag videos exceeding threshold',
    example: true,
  })
  @IsBoolean()
  autoFlag: boolean;

  @ApiProperty({
    description: 'Automatically reject videos exceeding threshold',
    example: false,
  })
  @IsBoolean()
  autoReject: boolean;
}
