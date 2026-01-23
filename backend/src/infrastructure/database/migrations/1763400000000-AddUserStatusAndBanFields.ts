import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserStatusAndBanFields1763400000000 implements MigrationInterface {
  name = 'AddUserStatusAndBanFields1763400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum type for user status
    await queryRunner.query(`
      CREATE TYPE "public"."users_status_enum" AS ENUM('ACTIVE', 'BANNED', 'SUSPENDED')
    `);

    // Add status column with default ACTIVE
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "status" "public"."users_status_enum" NOT NULL DEFAULT 'ACTIVE'
    `);

    // Add ban-related columns
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "ban_reason" text
    `);

    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "banned_at" TIMESTAMP
    `);

    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "banned_by" uuid
    `);

    // Add index on status for faster queries
    await queryRunner.query(`
      CREATE INDEX "IDX_users_status" ON "users" ("status")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.query(`DROP INDEX "public"."IDX_users_status"`);

    // Drop columns
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "banned_by"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "banned_at"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "ban_reason"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "status"`);

    // Drop enum type
    await queryRunner.query(`DROP TYPE "public"."users_status_enum"`);
  }
}
