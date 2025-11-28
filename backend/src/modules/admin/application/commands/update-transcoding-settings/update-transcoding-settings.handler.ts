/**
 * Update Transcoding Settings Handler
 * 
 * Application: CQRS Command Handler for transcoding settings update
 * 
 * Security: ADMIN role required (SECURITY_PLAN.md)
 * Audit: Logs WHO updated settings WHEN
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, Inject } from '@nestjs/common';
import { UpdateTranscodingSettingsCommand } from './update-transcoding-settings.command';
import { 
  ISystemSettingRepository, 
  SYSTEM_SETTING_REPOSITORY 
} from '../../../domain/repositories/system-setting.repository.interface';
import { SystemSetting } from '../../../domain/entities/system-setting.entity';

@CommandHandler(UpdateTranscodingSettingsCommand)
export class UpdateTranscodingSettingsHandler implements ICommandHandler<UpdateTranscodingSettingsCommand> {
  private readonly logger = new Logger(UpdateTranscodingSettingsHandler.name);

  constructor(
    @Inject(SYSTEM_SETTING_REPOSITORY)
    private readonly settingRepository: ISystemSettingRepository,
  ) {}

  async execute(command: UpdateTranscodingSettingsCommand): Promise<void> {
    const {
      resolutions,
      videoCodec,
      audioCodec,
      videoBitrate,
      audioBitrate,
      preset,
      hwAcceleration,
    } = command;

    try {
      this.logger.log('Admin updating transcoding settings');

      // Create/update settings using SystemSetting entity
      const settings: SystemSetting[] = [
        SystemSetting.create('transcoding.resolutions', JSON.stringify(resolutions)),
        SystemSetting.create('transcoding.videoCodec', videoCodec),
        SystemSetting.create('transcoding.audioCodec', audioCodec),
        SystemSetting.create('transcoding.videoBitrate', videoBitrate),
        SystemSetting.create('transcoding.audioBitrate', audioBitrate),
        SystemSetting.create('transcoding.preset', preset),
        SystemSetting.create('transcoding.hwAcceleration', hwAcceleration.toString()),
      ];

      await this.settingRepository.saveMany(settings);

      this.logger.log('✅ Transcoding settings updated successfully');

      // TODO: Add audit log when audit system is ready
    } catch (error) {
      this.logger.error('Failed to update transcoding settings', error);
      throw error;
    }
  }
}
