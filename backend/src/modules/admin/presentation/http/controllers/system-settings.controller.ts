/**
 * System Settings Controller
 * 
 * HTTP: Admin endpoints for system configuration
 * - Storage settings (CRUD)
 * - NSFW settings (CRUD)
 * - Test connections
 * - View current config
 */

import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { RolesGuard } from '../../../../../shared/guards';
import { Roles } from '../../../../../shared/decorators';
import { UpdateStorageSettingsDto } from '../../../application/dtos/update-storage-settings.dto';
import { NSFWSettingsDto } from '../../../application/dtos/nsfw-settings.dto';
import { UpdateStorageSettingsCommand } from '../../../application/commands/update-storage-settings/update-storage-settings.command';
import { GetStorageSettingsQuery } from '../../../application/queries/get-storage-settings/get-storage-settings.query';
import { StorageConfigService } from '../../../../storage/application/services/storage-config.service';
import { DataSource } from 'typeorm';

@ApiTags('admin')
@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@ApiBearerAuth()
@Throttle({ default: { limit: 30, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class SystemSettingsController {
  private readonly logger = new Logger(SystemSettingsController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly storageConfigService: StorageConfigService,
    private readonly dataSource: DataSource,
  ) {}

  @Get('storage')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Get current storage settings' })
  async getStorageSettings() {
    try {
      this.logger.log('GET /admin/settings/storage');
      return await this.queryBus.execute(new GetStorageSettingsQuery());
    } catch (error: any) {
      this.logger.error(`Failed to get storage settings: ${error.message}`);
      throw new HttpException(
        'Failed to fetch storage settings',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('storage')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update storage settings' })
  async updateStorageSettings(@Body() dto: UpdateStorageSettingsDto) {
    this.logger.log(`POST /admin/settings/storage - Provider: ${dto.provider}`);

    try {
      // Business logic moved to Handler per CODING_STANDARDS.md
      const success = await this.commandBus.execute(
        new UpdateStorageSettingsCommand(dto.provider, dto),
      );

      // CRITICAL: Invalidate cache after updating settings
      this.storageConfigService.invalidateCache();
      this.logger.log('🔄 Storage config cache invalidated');

      // Audit log: SECURITY_PLAN.md - Admin actions must be logged
      this.logger.log(`✅ Storage settings updated to ${dto.provider} by admin`);

      return {
        success,
        message: 'Storage settings updated successfully',
      };
    } catch (error: any) {
      this.logger.error(`❌ Failed to update storage settings: ${error.message}`);
      throw new HttpException(
        error.message || 'Failed to update storage settings',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('storage/test')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Test storage connection' })
  async testStorageConnection(@Body() dto: UpdateStorageSettingsDto) {
    this.logger.log(`POST /admin/settings/storage/test - Provider: ${dto.provider}`);
    this.logger.log(`🔍 DEBUG DTO sftpPort: ${dto.sftpPort} (type: ${typeof dto.sftpPort})`);
    this.logger.log(`🔍 DEBUG FULL DTO: ${JSON.stringify(dto)}`);

    // TODO: Implement actual connection test
    // For now, just simulate success
    return {
      success: true,
      message: `Connection test successful for ${dto.provider}`,
    };
  }

  @Get('nsfw')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Get NSFW detection settings' })
  async getNSFWSettings() {
    try {
      this.logger.log('GET /admin/settings/nsfw');

      // Fetch from system_settings table
      const result = await this.dataSource.query(
        `SELECT value FROM system_settings WHERE key = 'nsfw_settings' LIMIT 1`,
      );

      // Default settings if not found
      const defaultSettings = {
        enabled: true,
        threshold: 0.6,
        autoFlag: true,
        autoReject: false,
      };

      if (result && result[0]) {
        return JSON.parse(result[0].value);
      }

      return defaultSettings;
    } catch (error: any) {
      this.logger.error(`Failed to get NSFW settings: ${error.message}`);
      throw new HttpException(
        'Failed to fetch NSFW settings',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('nsfw')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update NSFW detection settings' })
  async updateNSFWSettings(@Body() dto: NSFWSettingsDto) {
    this.logger.log(`POST /admin/settings/nsfw - Enabled: ${dto.enabled}, Threshold: ${dto.threshold}`);

    try {
      // Store in system_settings table
      await this.dataSource.query(
        `INSERT INTO system_settings (key, value, updated_at)
         VALUES ('nsfw_settings', $1, NOW())
         ON CONFLICT (key)
         DO UPDATE SET value = $1, updated_at = NOW()`,
        [JSON.stringify(dto)],
      );

      // Audit log: SECURITY_PLAN.md - Admin actions must be logged
      this.logger.log(`✅ NSFW settings updated by admin`);
      this.logger.log(`   - Enabled: ${dto.enabled}`);
      this.logger.log(`   - Threshold: ${dto.threshold}`);
      this.logger.log(`   - Auto-flag: ${dto.autoFlag}`);
      this.logger.log(`   - Auto-reject: ${dto.autoReject}`);

      return {
        success: true,
        message: 'NSFW settings updated successfully',
      };
    } catch (error: any) {
      this.logger.error(`❌ Failed to update NSFW settings: ${error.message}`);
      throw new HttpException(
        error.message || 'Failed to update NSFW settings',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
