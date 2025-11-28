import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNSFWFieldsToVideos1763366576713 implements MigrationInterface {
    name = 'AddNSFWFieldsToVideos1763366576713'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "watch_history" DROP CONSTRAINT "FK_WATCH_HISTORY_USER"`);
        await queryRunner.query(`ALTER TABLE "watch_history" DROP CONSTRAINT "FK_WATCH_HISTORY_VIDEO"`);
        await queryRunner.query(`ALTER TABLE "favorites" DROP CONSTRAINT "FK_FAVORITES_USER"`);
        await queryRunner.query(`ALTER TABLE "favorites" DROP CONSTRAINT "FK_FAVORITES_VIDEO"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_WATCH_HISTORY_USER_VIDEO"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_WATCH_HISTORY_USER_TIME"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_FAVORITES_USER_VIDEO"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_FAVORITES_USER_TIME"`);
        await queryRunner.query(`ALTER TABLE "watch_history" ALTER COLUMN "watched_at" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "favorites" ALTER COLUMN "created_at" SET DEFAULT now()`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "favorites" ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "watch_history" ALTER COLUMN "watched_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`CREATE INDEX "IDX_FAVORITES_USER_TIME" ON "favorites" ("user_id", "created_at") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_FAVORITES_USER_VIDEO" ON "favorites" ("user_id", "video_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_WATCH_HISTORY_USER_TIME" ON "watch_history" ("user_id", "watched_at") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_WATCH_HISTORY_USER_VIDEO" ON "watch_history" ("user_id", "video_id") `);
        await queryRunner.query(`ALTER TABLE "favorites" ADD CONSTRAINT "FK_FAVORITES_VIDEO" FOREIGN KEY ("video_id") REFERENCES "videos"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "favorites" ADD CONSTRAINT "FK_FAVORITES_USER" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "watch_history" ADD CONSTRAINT "FK_WATCH_HISTORY_VIDEO" FOREIGN KEY ("video_id") REFERENCES "videos"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "watch_history" ADD CONSTRAINT "FK_WATCH_HISTORY_USER" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
