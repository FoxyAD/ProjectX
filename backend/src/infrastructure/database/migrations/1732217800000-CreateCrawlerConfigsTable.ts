import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateCrawlerConfigsTable1732217800000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'crawler_configs',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '255',
            isPrimary: true,
          },
          {
            name: 'site',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'status',
            type: 'varchar',
            length: '20',
          },
          {
            name: 'category_url',
            type: 'text',
          },
          {
            name: 'local_category_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'max_videos_per_run',
            type: 'int',
            default: 50,
          },
          {
            name: 'cron_schedule',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'last_crawled_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'next_crawl_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'total_videos_grabbed',
            type: 'int',
            default: 0,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'now()',
          },
        ],
        indices: [
          {
            name: 'IDX_crawler_config_site',
            columnNames: ['site'],
          },
          {
            name: 'IDX_crawler_config_status',
            columnNames: ['status'],
          },
          {
            name: 'IDX_crawler_config_next_crawl',
            columnNames: ['next_crawl_at'],
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('crawler_configs');
  }
}
