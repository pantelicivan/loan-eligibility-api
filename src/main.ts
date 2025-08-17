import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { BadRequestException, ValidationPipe } from '@nestjs/common';

// Transactions
import { initializeTransactionalContext } from 'typeorm-transactional';
import 'reflect-metadata';

// Modules
import { AppModule } from './application/app.module';

// Services
import { ConfigService } from './infrastructure/config/config.service';

// Constants
import { API_PREFIX } from './common/static/application.static';

async function bootstrap(): Promise<void> {
  initializeTransactionalContext();
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });

  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (validationErrors): BadRequestException => {
        return new BadRequestException(validationErrors);
      },
    }),
  );

  const options = new DocumentBuilder()
    .setTitle('Loan API')
    .setVersion('0.0.1')
    .addTag('Loan Applications')
    .build();

  app.setGlobalPrefix(API_PREFIX);
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('docs', app, document);

  await app.listen(app.get(ConfigService).get('PORT'));
}
bootstrap();
