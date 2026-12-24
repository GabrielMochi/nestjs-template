import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateShortLinks1798070400000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "short_links" (
        "alias" character varying(32) NOT NULL,
        "target_url" text NOT NULL,
        "expires_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "PK_short_links" PRIMARY KEY ("alias")
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "short_links"`);
  }
}
