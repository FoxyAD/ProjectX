/**
 * System Setting TypeORM Schema
 * 
 * Infrastructure: Persistence schema for system settings
 */

import { Entity, Column, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('system_settings')
export class SystemSettingSchema {
  @PrimaryColumn('varchar', { length: 255 })
  key: string;

  @Column('text')
  value: string;

  @Column('boolean', { default: false })
  encrypted: boolean;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
