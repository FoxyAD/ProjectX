/**
 * Migration: Add Resolution Column to Videos Table
 * 
 * Adds resolution field for video quality filtering
 * Values: 360p, 480p, 720p, 1080p, 4K
 */

import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddResolutionToVideos1732366000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'videos',
      new TableColumn({
        name: 'resolution',
        type: 'varchar',
        length: '10',
        isNullable: true,
        comment: 'Video resolution: 360p, 480p, 720p, 1080p, 4K',
      }),
    );

    // Optional: Create index for filtering by resolution
    await queryRunner.query(`
      CREATE INDEX "IDX_videos_resolution" ON "videos" ("resolution") WHERE "resolution" IS NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_videos_resolution"`);
    await queryRunner.dropColumn('videos', 'resolution');
  }
}
