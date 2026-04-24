import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Standalone DataSource used by the TypeORM CLI for migrations.
 *
 * Usage:
 *   npm run migration:run    – applies all pending migrations
 *   npm run migration:revert – reverts the last migration
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'pms',
  password: process.env.DB_PASSWORD ?? 'secret',
  database: process.env.DB_DATABASE ?? 'pms_mvp',
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/shared/db/migrations/*.ts'],
  migrationsTableName: 'typeorm_migrations',
});
