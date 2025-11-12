import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRolesAndPermissionsTables1762910950527 implements MigrationInterface {
    name = 'CreateRolesAndPermissionsTables1762910950527'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create permissions table
        await queryRunner.query(`
            CREATE TABLE "permissions" (
                "id" SERIAL NOT NULL,
                "name" character varying NOT NULL,
                "slug" character varying NOT NULL,
                "description" text,
                "category" character varying NOT NULL DEFAULT 'general',
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_permissions_name" UNIQUE ("name"),
                CONSTRAINT "UQ_permissions_slug" UNIQUE ("slug"),
                CONSTRAINT "PK_permissions" PRIMARY KEY ("id")
            )
        `);

        // Create roles table
        await queryRunner.query(`
            CREATE TABLE "roles" (
                "id" SERIAL NOT NULL,
                "name" character varying NOT NULL,
                "slug" character varying NOT NULL,
                "description" text,
                "is_system" boolean NOT NULL DEFAULT false,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_roles_name" UNIQUE ("name"),
                CONSTRAINT "UQ_roles_slug" UNIQUE ("slug"),
                CONSTRAINT "PK_roles" PRIMARY KEY ("id")
            )
        `);

        // Create role_permissions junction table
        await queryRunner.query(`
            CREATE TABLE "role_permissions" (
                "role_id" integer NOT NULL,
                "permission_id" integer NOT NULL,
                CONSTRAINT "PK_role_permissions" PRIMARY KEY ("role_id", "permission_id")
            )
        `);

        // Create user_roles junction table
        await queryRunner.query(`
            CREATE TABLE "user_roles" (
                "user_id" integer NOT NULL,
                "role_id" integer NOT NULL,
                CONSTRAINT "PK_user_roles" PRIMARY KEY ("user_id", "role_id")
            )
        `);

        // Create indexes for junction tables
        await queryRunner.query(`
            CREATE INDEX "IDX_role_permissions_role" ON "role_permissions" ("role_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_role_permissions_permission" ON "role_permissions" ("permission_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_user_roles_user" ON "user_roles" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_user_roles_role" ON "user_roles" ("role_id")
        `);

        // Add foreign keys for role_permissions
        await queryRunner.query(`
            ALTER TABLE "role_permissions"
            ADD CONSTRAINT "FK_role_permissions_role"
            FOREIGN KEY ("role_id") REFERENCES "roles"("id")
            ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "role_permissions"
            ADD CONSTRAINT "FK_role_permissions_permission"
            FOREIGN KEY ("permission_id") REFERENCES "permissions"("id")
            ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        // Add foreign keys for user_roles
        await queryRunner.query(`
            ALTER TABLE "user_roles"
            ADD CONSTRAINT "FK_user_roles_user"
            FOREIGN KEY ("user_id") REFERENCES "users"("id")
            ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_roles"
            ADD CONSTRAINT "FK_user_roles_role"
            FOREIGN KEY ("role_id") REFERENCES "roles"("id")
            ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop foreign keys
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_user_roles_role"`);
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_user_roles_user"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_role_permissions_permission"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_role_permissions_role"`);

        // Drop indexes
        await queryRunner.query(`DROP INDEX "IDX_user_roles_role"`);
        await queryRunner.query(`DROP INDEX "IDX_user_roles_user"`);
        await queryRunner.query(`DROP INDEX "IDX_role_permissions_permission"`);
        await queryRunner.query(`DROP INDEX "IDX_role_permissions_role"`);

        // Drop tables
        await queryRunner.query(`DROP TABLE "user_roles"`);
        await queryRunner.query(`DROP TABLE "role_permissions"`);
        await queryRunner.query(`DROP TABLE "roles"`);
        await queryRunner.query(`DROP TABLE "permissions"`);
    }

}
