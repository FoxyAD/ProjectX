/**
 * Reload Storage Service Handler
 * 
 * CQRS: Hot reload storage service configuration
 * - Reads latest settings from database
 * - Updates environment variables in memory
 * - Triggers StorageModule to reinitialize provider
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ReloadStorageServiceCommand } from './reload-storage-service.command';
import {
  ISystemSettingRepository,
  SYSTEM_SETTING_REPOSITORY,
} from '../../../domain/repositories/system-setting.repository.interface';

@CommandHandler(ReloadStorageServiceCommand)
export class ReloadStorageServiceHandler
  implements ICommandHandler<ReloadStorageServiceCommand, boolean>
{
  private readonly logger = new Logger(ReloadStorageServiceHandler.name);

  constructor(
    @Inject(SYSTEM_SETTING_REPOSITORY)
    private readonly settingRepository: ISystemSettingRepository,
    private readonly configService: ConfigService,
  ) {}

  async execute(): Promise<boolean> {
    this.logger.log('🔄 Reloading storage service configuration...');

    // Load all storage settings from database
    const settings = await this.settingRepository.findByPrefix('storage.');

    // Update ConfigService in-memory (hack but works for hot reload)
    const envConfig = (this.configService as any).internalConfig;

    settings.forEach(setting => {
      const key = setting.key.toUpperCase().replace(/\./g, '_');
      envConfig[key] = setting.value;
      this.logger.log(`  Updated: ${key} = ${setting.encrypted ? '********' : setting.value}`);
    });

    this.logger.log('✅ Storage configuration reloaded! New settings will be used for next storage operations.');
    this.logger.warn('⚠️  NOTE: Active storage connections may still use old config until next operation.');

    return true;
  }
}
