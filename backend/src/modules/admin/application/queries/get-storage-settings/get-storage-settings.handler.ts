/**
 * Get Storage Settings Handler
 * 
 * CQRS: Retrieves current storage configuration from database
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetStorageSettingsQuery } from './get-storage-settings.query';
import {
  ISystemSettingRepository,
  SYSTEM_SETTING_REPOSITORY,
} from '../../../domain/repositories/system-setting.repository.interface';

export interface StorageSettingsDto {
  provider: string;
  [key: string]: any; // Allow dynamic provider properties
  local?: { basePath: string; baseUrl: string };
  sftp?: {
    host: string;
    port: number;
    username: string;
    basePath: string;
    publicUrl: string;
  };
  s3?: {
    region: string;
    bucket: string;
    accessKeyId: string;
    endpoint?: string;
  };
}

@QueryHandler(GetStorageSettingsQuery)
export class GetStorageSettingsHandler
  implements IQueryHandler<GetStorageSettingsQuery, StorageSettingsDto>
{
  private readonly logger = new Logger(GetStorageSettingsHandler.name);

  constructor(
    @Inject(SYSTEM_SETTING_REPOSITORY)
    private readonly settingRepository: ISystemSettingRepository,
  ) {}

  async execute(): Promise<StorageSettingsDto> {
    const settings = await this.settingRepository.findByPrefix('storage.');
    
    const result: StorageSettingsDto = {
      provider: 'local', // default
    };

    settings.forEach(setting => {
      const key = setting.key.replace('storage.', '');
      const parts = key.split('.');

      if (key === 'provider') {
        result.provider = setting.value;
      } else if (parts.length >= 2) {
        const [provider, field] = parts;
        
        if (!result[provider]) {
          result[provider] = {};
        }
        
        // Don't expose passwords/secrets in response
        if (!setting.encrypted) {
          result[provider][field] = setting.value;
        } else {
          result[provider][field] = '••••••••'; // Masked
        }
      }
    });

    this.logger.log(`Retrieved storage settings for provider: ${result.provider}`);
    return result;
  }
}
