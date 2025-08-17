import { DataSource, DataSourceOptions } from 'typeorm';
import { addTransactionalDataSource } from 'typeorm-transactional';

// Config
import { ConfigService } from '../infrastructure/config/config.service';

const config = new ConfigService();

// Provera da li je TypeORM CLI u upotrebi
const isCliMode = process.argv.some((arg) => arg.includes('typeorm'));

const dataSource = isCliMode
  ? new DataSource(config.getTypeOrmConfig() as DataSourceOptions)
  : addTransactionalDataSource(
      new DataSource(config.getTypeOrmConfig() as DataSourceOptions),
    );

if (!isCliMode) {
  dataSource.initialize();
}

export default dataSource;
