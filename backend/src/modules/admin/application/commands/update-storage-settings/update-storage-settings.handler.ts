/**
 * Update Storage Settings Handler
 * 
 * CQRS: Handles storage settings update
 * - Validates settings
 * - Saves to database
 * - Returns success status
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateStorageSettingsCommand } from './update-storage-settings.command';
import {
  ISystemSettingRepository,
  SYSTEM_SETTING_REPOSITORY,
} from '../../../domain/repositories/system-setting.repository.interface';
import { SystemSetting } from '../../../domain/entities/system-setting.entity';

@CommandHandler(UpdateStorageSettingsCommand)
export class UpdateStorageSettingsHandler
  implements ICommandHandler<UpdateStorageSettingsCommand, boolean>
{
  private readonly logger = new Logger(UpdateStorageSettingsHandler.name);

  constructor(
    @Inject(SYSTEM_SETTING_REPOSITORY)
    private readonly settingRepository: ISystemSettingRepository,
  ) {}

  async execute(command: UpdateStorageSettingsCommand): Promise<boolean> {
    this.logger.log(`Updating storage settings to provider: ${command.provider}`);

    try {
      const settings: SystemSetting[] = [];
      const dto = command.dto;

      // Save provider setting
      settings.push(SystemSetting.create('storage.provider', command.provider));

      // Business logic: Extract and save provider-specific settings
      // This logic belongs in Handler per CODING_STANDARDS.md section "Backend Architecture"
      if (dto.provider === 'local') {
        if (dto.localBasePath) {
          settings.push(SystemSetting.create('storage.local.basePath', dto.localBasePath));
        }
        if (dto.localBaseUrl) {
          settings.push(SystemSetting.create('storage.local.baseUrl', dto.localBaseUrl));
        }
      } else if (dto.provider === 'sftp') {
        if (dto.sftpHost) {
          settings.push(SystemSetting.create('storage.sftp.host', dto.sftpHost));
        }
        if (dto.sftpPort) {
          settings.push(SystemSetting.create('storage.sftp.port', String(dto.sftpPort)));
        }
        if (dto.sftpUsername) {
          settings.push(SystemSetting.create('storage.sftp.username', dto.sftpUsername));
        }
        if (dto.sftpPassword) {
          // Password is sensitive - mark as encrypted per SECURITY_PLAN.md
          settings.push(SystemSetting.create('storage.sftp.password', dto.sftpPassword, true));
        }
        if (dto.sftpBasePath) {
          settings.push(SystemSetting.create('storage.sftp.basePath', dto.sftpBasePath));
        }
        if (dto.sftpPublicUrl) {
          settings.push(SystemSetting.create('storage.sftp.publicUrl', dto.sftpPublicUrl));
        }
      } else if (['s3', 'wasabi', 'r2', 'backblaze'].includes(dto.provider)) {
        if (dto.s3Region) {
          settings.push(SystemSetting.create(`storage.${dto.provider}.region`, dto.s3Region));
        }
        if (dto.s3Bucket) {
          settings.push(SystemSetting.create(`storage.${dto.provider}.bucket`, dto.s3Bucket));
        }
        if (dto.s3AccessKeyId) {
          // Access key is sensitive - mark as encrypted
          settings.push(SystemSetting.create(`storage.${dto.provider}.accessKeyId`, dto.s3AccessKeyId, true));
        }
        if (dto.s3SecretAccessKey) {
          // Secret key is sensitive - mark as encrypted
          settings.push(SystemSetting.create(`storage.${dto.provider}.secretAccessKey`, dto.s3SecretAccessKey, true));
        }
        if (dto.s3Endpoint) {
          settings.push(SystemSetting.create(`storage.${dto.provider}.endpoint`, dto.s3Endpoint));
        }
      }

      // Persist to database
      await this.settingRepository.saveMany(settings);

      this.logger.log(`✅ Storage settings updated successfully for provider: ${command.provider}`);
      this.logger.warn('⚠️  Backend restart required to apply new storage configuration');
      return true;
    } catch (error: any) {
      this.logger.error(`Failed to update storage settings: ${error.message}`, error.stack);
      throw new Error(`Storage settings update failed: ${error.message}`);
    }
  }
}
