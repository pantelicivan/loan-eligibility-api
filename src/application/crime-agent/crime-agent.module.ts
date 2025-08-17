import { Module } from '@nestjs/common';

// Modules
import { ConfigModule } from '../../infrastructure/config/config.module';

// Services
import { CrimeAgentService } from './crime-agent.service';

@Module({
  imports: [ConfigModule],
  providers: [CrimeAgentService],
  exports: [CrimeAgentService],
  controllers: [],
})
export class CrimeAgentModule {}
