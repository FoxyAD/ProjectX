/**
 * Migration: Create Transcode Jobs Table
 */

import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateTranscodeJobsTable1700000003000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'transcode_jobs',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'videoId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'sourceVideoPath',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'transcoding', 'completed', 'failed'],
            default: "'pending'",
            isNullable: false,
          },
          {
            name: 'qualities',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'completedQualities',
            type: 'text',
            default: "''",
            isNullable: false,
          },
          {
            name: 'hlsMasterPlaylistUrl',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'thumbnailUrl',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'outputDirectory',
            type: 'text',
            isNullable: false,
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
      'transcode_jobs',
      new TableIndex({
        name: 'IDX_TRANSCODE_JOB_STATUS',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'transcode_jobs',
      new TableIndex({
        name: 'IDX_TRANSCODE_JOB_VIDEO',
        columnNames: ['videoId'],
      }),
    );

    // Foreign key
    await queryRunner.createForeignKey(
      'transcode_jobs',
      new TableForeignKey({
        columnNames: ['videoId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'videos',
        onDelete: 'CASCADE',
        name: 'FK_TRANSCODE_JOB_VIDEO',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('transcode_jobs', 'FK_TRANSCODE_JOB_VIDEO');
    await queryRunner.dropIndex('transcode_jobs', 'IDX_TRANSCODE_JOB_VIDEO');
    await queryRunner.dropIndex('transcode_jobs', 'IDX_TRANSCODE_JOB_STATUS');
    await queryRunner.dropTable('transcode_jobs');
  }
}
