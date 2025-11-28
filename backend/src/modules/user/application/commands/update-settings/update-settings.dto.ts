import { IsString, IsBoolean, IsOptional, IsIn } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSettingsDto {
  // Privacy Settings
  @ApiPropertyOptional({ description: 'Profile visibility', enum: ['public', 'private'] })
  @IsOptional()
  @IsString()
  @IsIn(['public', 'private'])
  profileVisibility?: string;

  @ApiPropertyOptional({ description: 'Save watch history' })
  @IsOptional()
  @IsBoolean()
  saveWatchHistory?: boolean;

  @ApiPropertyOptional({ description: 'Show favorites publicly' })
  @IsOptional()
  @IsBoolean()
  showFavoritesPublicly?: boolean;

  @ApiPropertyOptional({ description: 'Show activity status' })
  @IsOptional()
  @IsBoolean()
  showActivityStatus?: boolean;

  // Playback Settings
  @ApiPropertyOptional({ description: 'Autoplay next video' })
  @IsOptional()
  @IsBoolean()
  autoplay?: boolean;

  @ApiPropertyOptional({ description: 'Default video quality', enum: ['auto', '2160p', '1080p', '720p', '480p', '360p'] })
  @IsOptional()
  @IsString()
  @IsIn(['auto', '2160p', '1080p', '720p', '480p', '360p'])
  defaultQuality?: string;

  @ApiPropertyOptional({ description: 'Default playback speed', enum: ['0.25', '0.5', '0.75', '1', '1.25', '1.5', '1.75', '2'] })
  @IsOptional()
  @IsString()
  @IsIn(['0.25', '0.5', '0.75', '1', '1.25', '1.5', '1.75', '2'])
  playbackSpeed?: string;

  @ApiPropertyOptional({ description: 'Always show subtitles' })
  @IsOptional()
  @IsBoolean()
  alwaysShowSubtitles?: boolean;

  @ApiPropertyOptional({ description: 'Default to theater mode' })
  @IsOptional()
  @IsBoolean()
  defaultTheaterMode?: boolean;

  // Notification Settings
  @ApiPropertyOptional({ description: 'Email notifications enabled' })
  @IsOptional()
  @IsBoolean()
  emailNotifications?: boolean;

  @ApiPropertyOptional({ description: 'Notify on new uploads from subscriptions' })
  @IsOptional()
  @IsBoolean()
  notifyNewUploads?: boolean;

  @ApiPropertyOptional({ description: 'Notify on comments' })
  @IsOptional()
  @IsBoolean()
  notifyComments?: boolean;

  @ApiPropertyOptional({ description: 'Notify on likes' })
  @IsOptional()
  @IsBoolean()
  notifyLikes?: boolean;

  @ApiPropertyOptional({ description: 'Notify on replies' })
  @IsOptional()
  @IsBoolean()
  notifyReplies?: boolean;
}
