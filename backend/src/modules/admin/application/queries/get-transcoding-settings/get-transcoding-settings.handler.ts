/**
 * Get Transcoding Settings Handler
 * 
 * Application: CQRS Query Handler for transcoding settings
 * 
 * Security: ADMIN role required (SECURITY_PLAN.md)
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger, Inject } from '@nestjs/common';
import { GetTranscodingSettingsQuery } from './get-transcoding-settings.query';
import { 
  ISystemSettingRepository, 
  SYSTEM_SETTING_REPOSITORY 
} from '../../../domain/repositories/system-setting.repository.interface';

export interface TranscodingSettingsDto {
  resolutions: string[];
  videoCodec: string;
  audioCodec: string;
  videoBitrate: string;
  audioBitrate: string;
  preset: string;
  hwAcceleration: boolean;
}

@QueryHandler(GetTranscodingSettingsQuery)
export class GetTranscodingSettingsHandler implements IQueryHandler<GetTranscodingSettingsQuery, TranscodingSettingsDto> {
  private readonly logger = new Logger(GetTranscodingSettingsHandler.name);

  constructor(
    @Inject(SYSTEM_SETTING_REPOSITORY)
    private readonly settingRepository: ISystemSettingRepository,
  ) {}

  async execute(_query: GetTranscodingSettingsQuery): Promise<TranscodingSettingsDto> {
    try {
      this.logger.log('Admin getting transcoding settings');

      const settings = await this.settingRepository.findByPrefix('transcoding.');
      
      // Build settings map
      const settingsMap: Record<string, string> = {};
      settings.forEach(setting => {
        const key = setting.key.replace('transcoding.', '');
        settingsMap[key] = setting.value;
      });

      // Return with defaults
      const result: TranscodingSettingsDto = {
        resolutions: settingsMap.resolutions ? JSON.parse(settingsMap.resolutions) : ['720p', '1080p'],
        videoCodec: settingsMap.videoCodec || 'libx264',
        audioCodec: settingsMap.audioCodec || 'aac',
        videoBitrate: settingsMap.videoBitrate || '5000k',
        audioBitrate: settingsMap.audioBitrate || '192k',
        preset: settingsMap.preset || 'medium',
        hwAcceleration: settingsMap.hwAcceleration === 'true',
      };

      this.logger.log('Transcoding settings retrieved successfully');
      return result;
    } catch (error) {
      this.logger.error('Failed to get transcoding settings', error);
      // Return defaults on error
      return {
        resolutions: ['720p', '1080p'],
        videoCodec: 'libx264',
        audioCodec: 'aac',
        videoBitrate: '5000k',
        audioBitrate: '192k',
        preset: 'medium',
        hwAcceleration: false,
      };
    }
  }
}
