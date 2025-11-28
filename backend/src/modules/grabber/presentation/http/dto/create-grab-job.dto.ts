/**
 * Create Grab Job DTO
 * 
 * Presentation Layer: Input validation for grab job creation
 * Reference: INDEX.md Section 6 - Presentation DTOs
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUrl, IsNotEmpty } from 'class-validator';

export class CreateGrabJobDto {
  @ApiProperty({
    example: 'https://www.pornhub.com/view_video.php?viewkey=abc123',
    description: 'Source video URL (Pornhub, xHamster, xVideos)',
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl()
  sourceUrl!: string;
}
