/**
 * Migration: Create Grab Jobs Table
 */

import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateGrabJobsTable1700000002000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'grab_jobs',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'sourceUrl',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'downloading', 'processing', 'completed', 'failed'],
            default: "'pending'",
            isNullable: false,
          },
          {
            name: 'videoId',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'source',
            type: 'enum',
            enum: ['pornhub', 'xhamster', 'xvideos'],
            isNullable: false,
          },
          {
            name: 'title',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'duration',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'downloadedPath',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'errorMessage',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'attempts',
            type: 'int',
            default: 0,
            isNullable: false,
          },
          {
            name: 'maxAttempts',
            type: 'int',
            default: 3,
            isNullable: false,
          },
          {
            name: 'createdBy',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'completedAt',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
      true,
    );

    // Create indexes
    await queryRunner.createIndex(
      'grab_jobs',
      new TableIndex({
        name: 'IDX_GRAB_JOB_STATUS',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'grab_jobs',
      new TableIndex({
        name: 'IDX_GRAB_JOB_SOURCE',
        columnNames: ['source'],
      }),
    );

    await queryRunner.createIndex(
      'grab_jobs',
      new TableIndex({
        name: 'IDX_GRAB_JOB_VIDEO',
        columnNames: ['videoId'],
      }),
    );

    // Foreign keys
    await queryRunner.createForeignKey(
      'grab_jobs',
      new TableForeignKey({
        columnNames: ['videoId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'videos',
        onDelete: 'SET NULL',
        name: 'FK_GRAB_JOB_VIDEO',
      }),
    );

    await queryRunner.createForeignKey(
      'grab_jobs',
      new TableForeignKey({
        columnNames: ['createdBy'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
        name: 'FK_GRAB_JOB_USER',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('grab_jobs', 'FK_GRAB_JOB_USER');
    await queryRunner.dropForeignKey('grab_jobs', 'FK_GRAB_JOB_VIDEO');
    await queryRunner.dropIndex('grab_jobs', 'IDX_GRAB_JOB_VIDEO');
    await queryRunner.dropIndex('grab_jobs', 'IDX_GRAB_JOB_SOURCE');
    await queryRunner.dropIndex('grab_jobs', 'IDX_GRAB_JOB_STATUS');
    await queryRunner.dropTable('grab_jobs');
  }
}
