import { MigrationInterface, QueryRunner, Table } from 'typeorm';

// Static
import { DATABASE_TABLE_NAMES } from '../../common/static/application.static';
export class CreateLoanApplicationsTable1755242162514
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: `${DATABASE_TABLE_NAMES.LOAN_APPLICATIONS}`,
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'applicant_name',
            type: 'varchar',
          },
          {
            name: 'credit_score',
            type: 'int',
          },
          {
            name: 'monthly_income',
            type: 'numeric',
          },
          {
            name: 'requested_amount',
            type: 'numeric',
          },
          {
            name: 'loan_term_months',
            type: 'int',
          },
          {
            name: 'eligible',
            type: 'boolean',
          },
          {
            name: 'reason',
            type: 'varchar',
          },
          {
            name: 'crime_grade',
            type: 'int',
          },
          {
            name: 'created_at',
            type: 'timestamp with time zone',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp with time zone',
            default: 'now()',
          },
        ],
      }),
      true,
      true,
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable(
      `${DATABASE_TABLE_NAMES.LOAN_APPLICATIONS}`,
      true,
      true,
      true,
    );
  }
}
