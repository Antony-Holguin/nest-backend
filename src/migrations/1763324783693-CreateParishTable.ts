import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateParishTable1763324783693 implements MigrationInterface {
    name = 'CreateParishTable1763324783693'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "parishes" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "created_by_id" integer NOT NULL, "city_id" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_c306a10bc35df0e4ec2ee66363d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "parishes" ADD CONSTRAINT "FK_e53fe4951a95fc714a775dd56c1" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "parishes" ADD CONSTRAINT "FK_b3c593b5cc9819885239bfd7d27" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "parishes" DROP CONSTRAINT "FK_b3c593b5cc9819885239bfd7d27"`);
        await queryRunner.query(`ALTER TABLE "parishes" DROP CONSTRAINT "FK_e53fe4951a95fc714a775dd56c1"`);
        await queryRunner.query(`DROP TABLE "parishes"`);
    }

}
