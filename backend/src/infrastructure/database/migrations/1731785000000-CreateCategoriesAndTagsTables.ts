/**
 * Migration: Create Categories and Tags Tables
 * 
 * DDD: Infrastructure layer database schema
 * - categories table
 * - tags table
 * - video_categories (junction table)
 * - video_tags (junction table)
 */

import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateCategoriesAndTagsTables1731785000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create categories table
    await queryRunner.createTable(
      new Table({
        name: 'categories',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'slug',
            type: 'varchar',
            length: '100',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'video_count',
            type: 'int',
            default: 0,
            isNullable: false,
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    // Create tags table
    await queryRunner.createTable(
      new Table({
        name: 'tags',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '50',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'slug',
            type: 'varchar',
            length: '50',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'video_count',
            type: 'int',
            default: 0,
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    // Create video_categories junction table
    await queryRunner.createTable(
      new Table({
        name: 'video_categories',
        columns: [
          {
            name: 'videoId',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'categoryId',
            type: 'uuid',
            isPrimary: true,
          },
        ],
      }),
      true,
    );

    // Create video_tags junction table
    await queryRunner.createTable(
      new Table({
        name: 'video_tags',
        columns: [
          {
            name: 'videoId',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'tagId',
            type: 'uuid',
            isPrimary: true,
          },
        ],
      }),
      true,
    );

    // Create indexes for categories
    await queryRunner.createIndex(
      'categories',
      new TableIndex({
        name: 'IDX_CATEGORY_SLUG',
        columnNames: ['slug'],
      }),
    );

    await queryRunner.createIndex(
      'categories',
      new TableIndex({
        name: 'IDX_CATEGORY_ACTIVE',
        columnNames: ['is_active'],
      }),
    );

    // Create indexes for tags
    await queryRunner.createIndex(
      'tags',
      new TableIndex({
        name: 'IDX_TAG_SLUG',
        columnNames: ['slug'],
      }),
    );

    await queryRunner.createIndex(
      'tags',
      new TableIndex({
        name: 'IDX_TAG_NAME',
        columnNames: ['name'],
      }),
    );

    // Create foreign keys for video_categories
    await queryRunner.createForeignKey(
      'video_categories',
      new TableForeignKey({
        columnNames: ['videoId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'videos',
        onDelete: 'CASCADE',
        name: 'FK_VIDEO_CATEGORIES_VIDEO',
      }),
    );

    await queryRunner.createForeignKey(
      'video_categories',
      new TableForeignKey({
        columnNames: ['categoryId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'categories',
        onDelete: 'CASCADE',
        name: 'FK_VIDEO_CATEGORIES_CATEGORY',
      }),
    );

    // Create foreign keys for video_tags
    await queryRunner.createForeignKey(
      'video_tags',
      new TableForeignKey({
        columnNames: ['videoId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'videos',
        onDelete: 'CASCADE',
        name: 'FK_VIDEO_TAGS_VIDEO',
      }),
    );

    await queryRunner.createForeignKey(
      'video_tags',
      new TableForeignKey({
        columnNames: ['tagId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tags',
        onDelete: 'CASCADE',
        name: 'FK_VIDEO_TAGS_TAG',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys
    await queryRunner.dropForeignKey('video_tags', 'FK_VIDEO_TAGS_TAG');
    await queryRunner.dropForeignKey('video_tags', 'FK_VIDEO_TAGS_VIDEO');
    await queryRunner.dropForeignKey('video_categories', 'FK_VIDEO_CATEGORIES_CATEGORY');
    await queryRunner.dropForeignKey('video_categories', 'FK_VIDEO_CATEGORIES_VIDEO');

    // Drop indexes
    await queryRunner.dropIndex('tags', 'IDX_TAG_NAME');
    await queryRunner.dropIndex('tags', 'IDX_TAG_SLUG');
    await queryRunner.dropIndex('categories', 'IDX_CATEGORY_ACTIVE');
    await queryRunner.dropIndex('categories', 'IDX_CATEGORY_SLUG');

    // Drop tables
    await queryRunner.dropTable('video_tags');
    await queryRunner.dropTable('video_categories');
    await queryRunner.dropTable('tags');
    await queryRunner.dropTable('categories');
  }
}
