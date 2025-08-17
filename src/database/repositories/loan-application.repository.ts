import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Entities
import { LoanApplication } from '../entities';

// Repositories
import { BaseRepository } from './base.repository';

@Injectable()
export class LoanApplicationRepository extends BaseRepository<LoanApplication> {
  protected alias: string;

  constructor(
    @InjectRepository(LoanApplication)
    protected repo: Repository<LoanApplication>,
  ) {
    super(repo);
    this.alias = 'loanApplication';
  }
}
