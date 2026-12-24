import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { databaseConfig } from '@infrastructure/config/database/database.config';
import { dataSourceOptions } from './data-source-options';

// Entry point for the TypeORM CLI (`pnpm migration:*`), which runs outside Nest.
if (existsSync('.env')) process.loadEnvFile('.env');

export default new DataSource(dataSourceOptions(databaseConfig()));
