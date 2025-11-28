/**
 * Migration: Create Videos Table
 */

import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateVideosTable1700000001000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'videos',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'title',
            type: 'varchar',
            length: '200',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['processing', 'ready', 'failed'],
            default: "'processing'",
            isNullable: false,
          },
          {
            name: 'duration',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'hlsUrl',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'thumbnailUrl',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'viewsCount',
            type: 'int',
            default: 0,
            isNullable: false,
          },
          {
            name: 'uploadedBy',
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
        ],
      }),
      true,
    );

    // Create indexes
    await queryRunner.createIndex(
      'videos',
      new TableIndex({
        name: 'IDX_VIDEO_STATUS',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'videos',
      new TableIndex({
        name: 'IDX_VIDEO_UPLOADED_BY',
        columnNames: ['uploadedBy'],
      }),
    );

    // Create foreign key to users
    await queryRunner.createForeignKey(
      'videos',
      new TableForeignKey({
        columnNames: ['uploadedBy'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
        name: 'FK_VIDEO_USER',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('videos', 'FK_VIDEO_USER');
    await queryRunner.dropIndex('videos', 'IDX_VIDEO_UPLOADED_BY');
    await queryRunner.dropIndex('videos', 'IDX_VIDEO_STATUS');
    await queryRunner.dropTable('videos');
  }
}
