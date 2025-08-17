import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Modules
import { ConfigModule } from '../../infrastructure/config/config.module';

// Controllers
import { LoanApplicationController } from './loan-application.controller';

// Services
import { LoanApplicationService } from './loan-application.service';

// Entities
import { LoanApplication } from '../../database/entities';

// Repositories
import { LoanApplicationRepository } from '../../database/repositories';
import { CrimeAgentService } from '../crime-agent/crime-agent.service';

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([LoanApplication])],
  providers: [
    LoanApplicationService,
    CrimeAgentService,
    LoanApplicationRepository,
  ],
  exports: [LoanApplicationService, LoanApplicationRepository],
  controllers: [LoanApplicationController],
})
export class LoanApplicationModule {}
