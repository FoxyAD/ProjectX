/**
 * Trigger Transcode DTO
 * 
 * Presentation Layer: Input validation for manually triggering video transcoding
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class TriggerTranscodeDto {
  @ApiProperty({
    example: './storage/uploads/550e8400-e29b-41d4-a716-446655440000.mp4',
    description: 'Path to the video file to transcode',
  })
  @IsString()
  @IsNotEmpty()
  filePath!: string;
}
