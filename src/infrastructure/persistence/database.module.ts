import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@infrastructure/config/config.module';
import {
  type DatabaseConfig,
  databaseConfig,
} from '@infrastructure/config/database/database.config';
import { dataSourceOptions } from './data-source-options';

/** The app's only database connection. Exports TypeORM's `DataSource`. */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [databaseConfig.KEY],
      useFactory: (config: DatabaseConfig) => dataSourceOptions(config),
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
