import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

// Transactions
import { DataSource, DataSourceOptions } from 'typeorm';
import { addTransactionalDataSource } from 'typeorm-transactional';

// Modules
import { LoanApplicationModule } from './loan-application/loan-application.module';
import { CrimeAgentModule } from './crime-agent/crime-agent.module';

// Independent integration modules
import { ConfigModule } from '../infrastructure/config/config.module';

// Services
import { ConfigService } from '../infrastructure/config/config.service';

// Core
import { ServerExceptionFilter } from '../infrastructure/core/filters/exception/server-exception.filter';
import { HttpExceptionFilter } from '../infrastructure/core/filters/exception/http-exception.filter';

@Module({
  imports: [
    // Libraries
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => config.getTypeOrmConfig(),
      async dataSourceFactory(options: DataSourceOptions) {
        // Applying transactional functionality.
        const dataSource = await new DataSource(options).initialize();
        return addTransactionalDataSource(dataSource);
      },
    }),

    ConfigModule,
    LoanApplicationModule,
    CrimeAgentModule,
  ],
  providers: [
    HttpExceptionFilter,
    {
      provide: APP_FILTER,
      useClass: ServerExceptionFilter,
    },
  ],
})
export class AppModule {}
