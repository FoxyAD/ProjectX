/**
 * TypeORM Data Source for Migrations
 * 
 * Separate from NestJS config for CLI usage
 */

import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

// Load .env file
dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'postgres',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'adult_tube',
  entities: [__dirname + '/../../modules/**/*.orm-entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: process.env.NODE_ENV !== 'production', // Auto-sync only in dev, use migrations in production
  logging: process.env.DB_LOGGING === 'true',
});
