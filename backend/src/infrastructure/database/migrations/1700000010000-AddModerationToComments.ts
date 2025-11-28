import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddModerationToComments1700000010000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add moderationStatus column to comments table
    await queryRunner.addColumn(
      'comments',
      new TableColumn({
        name: 'moderationStatus',
        type: 'varchar',
        length: '20',
        default: "'pending'",
        isNullable: false,
      }),
    );

    // Add moderatedBy column (who moderated the comment)
    await queryRunner.addColumn(
      'comments',
      new TableColumn({
        name: 'moderatedBy',
        type: 'uuid',
        isNullable: true,
      }),
    );

    // Add moderatedAt column
    await queryRunner.addColumn(
      'comments',
      new TableColumn({
        name: 'moderatedAt',
        type: 'timestamp',
        isNullable: true,
      }),
    );

    // Add moderationReason column
    await queryRunner.addColumn(
      'comments',
      new TableColumn({
        name: 'moderationReason',
        type: 'text',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('comments', 'moderationReason');
    await queryRunner.dropColumn('comments', 'moderatedAt');
    await queryRunner.dropColumn('comments', 'moderatedBy');
    await queryRunner.dropColumn('comments', 'moderationStatus');
  }
}
