import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePostsTable1762835185735 implements MigrationInterface {
    name = 'CreatePostsTable1762835185735'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "posts" 
            ("id" SERIAL NOT NULL, 
            "title" character varying(255) NOT NULL, 
            "description" character varying(255) NOT NULL, 
            "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
            "isActive" boolean NOT NULL DEFAULT true,
            "author" character varying(100),
            CONSTRAINT "PK_2829ac61eff60fcec60d7274b9e" 
            PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "posts"`);
    }

}
