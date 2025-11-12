import { DataSource } from 'typeorm';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: '12042002',
  database: 'nestjs_auth_db',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*{.ts,.js}'],
  synchronize: false, // IMPORTANTE: false en producción
  logging: true,
});

