import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateCountries1763183016787 implements MigrationInterface {
    name = 'CreateCountries1763183016787'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Solo crear la tabla countries
        await queryRunner.query(`CREATE TABLE "countries" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "active" boolean NOT NULL DEFAULT true, "created_by_id" integer NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_b2d7006793e8697ab3ae2deff18" PRIMARY KEY ("id"))`);

        // Agregar la foreign key a users
        await queryRunner.query(`ALTER TABLE "countries" ADD CONSTRAINT "FK_a189759e00af45f44ebdbb4aa34" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Eliminar la foreign key primero
        await queryRunner.query(`ALTER TABLE "countries" DROP CONSTRAINT "FK_a189759e00af45f44ebdbb4aa34"`);

        // Eliminar la tabla countries
        await queryRunner.query(`DROP TABLE "countries"`);
    }

}
