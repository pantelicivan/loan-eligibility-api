import {
  BaseEntity,
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

// Static
import { DATABASE_TABLE_NAMES } from '../../common/static/application.static';

// Decorators
import { ColumnNumericTransformer } from '../../infrastructure/core/transformers/column-numeric.transformer';

@Entity(DATABASE_TABLE_NAMES.LOAN_APPLICATIONS)
export class LoanApplication extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'applicant_name', type: 'varchar' })
  applicantName: string;

  @Column({ name: 'credit_score', type: 'int' })
  creditScore: number;

  @Column({
    name: 'monthly_income',
    type: 'numeric',
    transformer: new ColumnNumericTransformer(),
  })
  monthlyIncome: number;

  @Column({
    name: 'requested_amount',
    type: 'numeric',
    transformer: new ColumnNumericTransformer(),
  })
  requestedAmount: number;

  @Column({ name: 'loan_term_months', type: 'int' })
  loanTermMonths: number;

  @Column({ name: 'eligible', type: 'boolean' })
  eligible: boolean;

  @Column({ name: 'reason', type: 'varchar' })
  reason: string;

  @Column({
    name: 'crime_grade',
    type: 'int',
  })
  crimeGrade: number;

  @CreateDateColumn({
    type: 'timestamp with time zone',
    name: 'created_at',
  })
  createdAt?: Date;

  @UpdateDateColumn({
    type: 'timestamp with time zone',
    name: 'updated_at',
    select: false,
  })
  updatedAt?: Date;
}
