/**
 * System Setting Repository Implementation
 * 
 * Infrastructure: TypeORM implementation of system settings repository
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { ISystemSettingRepository } from '../../../../domain/repositories/system-setting.repository.interface';
import { SystemSetting } from '../../../../domain/entities/system-setting.entity';
import { SystemSettingSchema } from '../entities/system-setting.schema';

@Injectable()
export class SystemSettingRepository implements ISystemSettingRepository {
  constructor(
    @InjectRepository(SystemSettingSchema)
    private readonly repository: Repository<SystemSettingSchema>,
  ) {}

  async findByKey(key: string): Promise<SystemSetting | null> {
    const schema = await this.repository.findOne({ where: { key } });
    return schema ? this.toDomain(schema) : null;
  }

  async findAll(): Promise<SystemSetting[]> {
    const schemas = await this.repository.find();
    return schemas.map(schema => this.toDomain(schema));
  }

  async findByPrefix(prefix: string): Promise<SystemSetting[]> {
    const schemas = await this.repository.find({
      where: { key: Like(`${prefix}%`) },
    });
    return schemas.map(schema => this.toDomain(schema));
  }

  async save(setting: SystemSetting): Promise<void> {
    const schema = this.toSchema(setting);
    await this.repository.save(schema);
  }

  async saveMany(settings: SystemSetting[]): Promise<void> {
    const schemas = settings.map(s => this.toSchema(s));
    await this.repository.save(schemas);
  }

  async delete(key: string): Promise<void> {
    await this.repository.delete({ key });
  }

  private toDomain(schema: SystemSettingSchema): SystemSetting {
    return SystemSetting.create(
      schema.key,
      schema.value,
      schema.encrypted,
      schema.key, // Use key as ID
    );
  }

  private toSchema(setting: SystemSetting): SystemSettingSchema {
    const schema = new SystemSettingSchema();
    schema.key = setting.key;
    schema.value = setting.value;
    schema.encrypted = setting.encrypted;
    schema.updatedAt = setting.updatedAt;
    return schema;
  }
}
