/**
 * Migration: Create Watch History and Favorites Tables
 */

import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateHistoryAndFavoritesTables1731786000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create watch_history table
    await queryRunner.createTable(
      new Table({
        name: 'watch_history',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'video_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'watched_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'progress',
            type: 'int',
            default: 0,
            isNullable: false,
          },
        ],
      }),
      true,
    );

    // Create favorites table
    await queryRunner.createTable(
      new Table({
        name: 'favorites',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'video_id',
            type: 'uuid',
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

    // Indexes for watch_history
    await queryRunner.createIndex(
      'watch_history',
      new TableIndex({
        name: 'IDX_WATCH_HISTORY_USER_VIDEO',
        columnNames: ['user_id', 'video_id'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'watch_history',
      new TableIndex({
        name: 'IDX_WATCH_HISTORY_USER_TIME',
        columnNames: ['user_id', 'watched_at'],
      }),
    );

    // Indexes for favorites
    await queryRunner.createIndex(
      'favorites',
      new TableIndex({
        name: 'IDX_FAVORITES_USER_VIDEO',
        columnNames: ['user_id', 'video_id'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'favorites',
      new TableIndex({
        name: 'IDX_FAVORITES_USER_TIME',
        columnNames: ['user_id', 'created_at'],
      }),
    );

    // Foreign keys for watch_history
    await queryRunner.createForeignKey(
      'watch_history',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
        name: 'FK_WATCH_HISTORY_USER',
      }),
    );

    await queryRunner.createForeignKey(
      'watch_history',
      new TableForeignKey({
        columnNames: ['video_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'videos',
        onDelete: 'CASCADE',
        name: 'FK_WATCH_HISTORY_VIDEO',
      }),
    );

    // Foreign keys for favorites
    await queryRunner.createForeignKey(
      'favorites',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
        name: 'FK_FAVORITES_USER',
      }),
    );

    await queryRunner.createForeignKey(
      'favorites',
      new TableForeignKey({
        columnNames: ['video_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'videos',
        onDelete: 'CASCADE',
        name: 'FK_FAVORITES_VIDEO',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys
    await queryRunner.dropForeignKey('favorites', 'FK_FAVORITES_VIDEO');
    await queryRunner.dropForeignKey('favorites', 'FK_FAVORITES_USER');
    await queryRunner.dropForeignKey('watch_history', 'FK_WATCH_HISTORY_VIDEO');
    await queryRunner.dropForeignKey('watch_history', 'FK_WATCH_HISTORY_USER');

    // Drop indexes
    await queryRunner.dropIndex('favorites', 'IDX_FAVORITES_USER_TIME');
    await queryRunner.dropIndex('favorites', 'IDX_FAVORITES_USER_VIDEO');
    await queryRunner.dropIndex('watch_history', 'IDX_WATCH_HISTORY_USER_TIME');
    await queryRunner.dropIndex('watch_history', 'IDX_WATCH_HISTORY_USER_VIDEO');

    // Drop tables
    await queryRunner.dropTable('favorites');
    await queryRunner.dropTable('watch_history');
  }
}
