/**
 * Update Transcoding Settings DTO
 * 
 * Application: Data transfer object for transcoding configuration
 */

import { IsString, IsBoolean, IsArray, IsOptional, IsIn } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTranscodingSettingsDto {
  @ApiPropertyOptional({
    description: 'Resolutions to transcode to',
    example: ['360p', '480p', '720p', '1080p'],
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  resolutions?: string[];

  @ApiPropertyOptional({
    description: 'Video codec',
    example: 'libx264',
  })
  @IsOptional()
  @IsString()
  @IsIn(['libx264', 'libx265', 'h264_nvenc', 'hevc_nvenc'])
  videoCodec?: string;

  @ApiPropertyOptional({
    description: 'Audio codec',
    example: 'aac',
  })
  @IsOptional()
  @IsString()
  @IsIn(['aac', 'mp3', 'opus'])
  audioCodec?: string;

  @ApiPropertyOptional({
    description: 'Video bitrate',
    example: '5000k',
  })
  @IsOptional()
  @IsString()
  videoBitrate?: string;

  @ApiPropertyOptional({
    description: 'Audio bitrate',
    example: '192k',
  })
  @IsOptional()
  @IsString()
  audioBitrate?: string;

  @ApiPropertyOptional({
    description: 'Encoding preset',
    example: 'medium',
  })
  @IsOptional()
  @IsString()
  @IsIn(['ultrafast', 'superfast', 'veryfast', 'faster', 'fast', 'medium', 'slow', 'slower', 'veryslow'])
  preset?: string;

  @ApiPropertyOptional({
    description: 'Enable hardware acceleration',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  hwAcceleration?: boolean;
}
