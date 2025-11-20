import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePropertiesTable1763441165632 implements MigrationInterface {
    name = 'CreatePropertiesTable1763441165632'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."properties_status_enum" AS ENUM('available', 'reserved', 'sold', 'rented')`);
        await queryRunner.query(`CREATE TABLE "properties" ("id" SERIAL NOT NULL, "title" character varying(150) NOT NULL, "description" text NOT NULL, "price" numeric(12,2) NOT NULL, "totalArea" numeric(10,2) NOT NULL, "builtArea" numeric(10,2), "rooms" integer NOT NULL, "bathrooms" integer NOT NULL, "parkingSpaces" integer NOT NULL, "kitchens" integer NOT NULL, "address" character varying(200) NOT NULL, "zipCode" character varying(20) NOT NULL, "latitude" numeric(10,7), "longitude" numeric(10,7), "propertyAge" integer, "floorNumber" integer, "totalFloors" integer, "furnished" boolean NOT NULL DEFAULT false, "arePetsAllowed" boolean NOT NULL DEFAULT false, "country_id" integer NOT NULL, "city_id" integer NOT NULL, "parrish_id" integer NOT NULL, "category_id" integer NOT NULL, "created_by_id" integer NOT NULL, "status" "public"."properties_status_enum" NOT NULL DEFAULT 'available', "active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_2d83bfa0b9fcd45dee1785af44d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "properties" ADD CONSTRAINT "FK_0ada30a7bbc8216b5cf9c452d08" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "properties" ADD CONSTRAINT "FK_e84dd96eca02f3de6007a22f7fb" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "properties" ADD CONSTRAINT "FK_5c0c69d7ca84f1e5a225de1e509" FOREIGN KEY ("parrish_id") REFERENCES "parishes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "properties" ADD CONSTRAINT "FK_942153ffb396b3aa3ed7d70c091" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "properties" ADD CONSTRAINT "FK_5b8c57cb70a71bb267b23a7f441" FOREIGN KEY ("created_by_id") REFERENCES "countries"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "properties" DROP CONSTRAINT "FK_5b8c57cb70a71bb267b23a7f441"`);
        await queryRunner.query(`ALTER TABLE "properties" DROP CONSTRAINT "FK_942153ffb396b3aa3ed7d70c091"`);
        await queryRunner.query(`ALTER TABLE "properties" DROP CONSTRAINT "FK_5c0c69d7ca84f1e5a225de1e509"`);
        await queryRunner.query(`ALTER TABLE "properties" DROP CONSTRAINT "FK_e84dd96eca02f3de6007a22f7fb"`);
        await queryRunner.query(`ALTER TABLE "properties" DROP CONSTRAINT "FK_0ada30a7bbc8216b5cf9c452d08"`);
        await queryRunner.query(`DROP TABLE "properties"`);
        await queryRunner.query(`DROP TYPE "public"."properties_status_enum"`);
    }

}
