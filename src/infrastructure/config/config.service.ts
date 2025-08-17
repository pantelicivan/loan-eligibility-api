import { Injectable } from '@nestjs/common';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import * as fs from 'fs';

@Injectable()
export class ConfigService {
  private readonly envConfig: Record<string, string | undefined>;
  private TEST_ENV: boolean;

  constructor() {
    this.TEST_ENV = process.env.NODE_ENV === 'test';
    if (this.TEST_ENV) {
      this.envConfig = dotenv.parse(fs.readFileSync('.env.test'));
      return;
    }
    dotenv.config();
    this.envConfig = process.env;
  }

  /**
   * Returns an ENV entry by key.
   * @param key - Key string.
   * @returns - ENV value.
   */
  get(key: string): string {
    return this.envConfig[key] || '';
  }

  /**
   * @returns TypeORM config.
   */
  getTypeOrmConfig(): TypeOrmModuleOptions {
    return {
      type: 'postgres',
      host: this.get('DATABASE_HOST'),
      port: parseInt(this.get('DATABASE_PORT')),
      username: this.get('DATABASE_USER'),
      password: this.get('DATABASE_PASSWORD'),
      database: this.get('DATABASE_NAME'),
      ssl:
        this.get('DATABASE_SSL') === 'true'
          ? {
              ca: fs.readFileSync(
                __dirname +
                  '/../../../database-certificates/' +
                  this.get('DATABASE_SSL_CERTIFICATE_NAME'),
              ),
            }
          : false,
      entities: [__dirname + '/../../database/entities/**/*.entity{.ts,.js}'],
      // We are using migrations, synchronize should be set to false.
      synchronize: false,
      // Run migrations automatically,
      // you can disable this if you prefer running migration manually.
      migrationsRun: false,
      logging: this.get('DATABASE_LOGGING') == 'true',
      // logger: 'file',
      // allow both start:prod and start:dev to use migrations
      // __dirname is either dist or src folder, meaning either
      // the compiled js in prod or the ts in dev
      migrations: [__dirname + '/../../database/migrations/**/*{.ts,.js}'],
      cache: false,
    };
  }
}
