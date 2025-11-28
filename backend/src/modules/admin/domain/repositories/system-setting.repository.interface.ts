/**
 * System Setting Repository Interface
 * 
 * DDD: Port for system settings persistence
 */

import { SystemSetting } from '../entities/system-setting.entity';

export const SYSTEM_SETTING_REPOSITORY = Symbol('SYSTEM_SETTING_REPOSITORY');

export interface ISystemSettingRepository {
  findByKey(key: string): Promise<SystemSetting | null>;
  findAll(): Promise<SystemSetting[]>;
  findByPrefix(prefix: string): Promise<SystemSetting[]>;
  save(setting: SystemSetting): Promise<void>;
  saveMany(settings: SystemSetting[]): Promise<void>;
  delete(key: string): Promise<void>;
}
