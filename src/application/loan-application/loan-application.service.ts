import { Injectable } from '@nestjs/common';

// Services
import { BaseService } from '../base/service/base.service';

// Entities
import { LoanApplication } from '../../database/entities';

// Repositories
import { LoanApplicationRepository } from '../../database/repositories';

// Contracts
import {
  CreateLoanApplicationPayload,
  EligibilityResult,
} from './contracts/loan-application.contracts';

// Async Results
import {
  AsyncResult,
  Success,
  Error,
  isErr,
} from '../../infrastructure/core/results/errors/result';

// Errors
import { EntityNotFound } from '../../common/static/results/application.errors';
import { CrimeAgentService } from '../crime-agent/crime-agent.service';
import {
  CrimeFetchError,
  GeocodeError,
} from '../crime-agent/static/results/crime-agent.errors';

@Injectable()
export class LoanApplicationService extends BaseService<LoanApplication> {
  constructor(
    private readonly loanApplicationRepository: LoanApplicationRepository,

    private readonly crimeAgentService: CrimeAgentService,
  ) {
    super(loanApplicationRepository);
  }

  /**
   * Get loan application by id.
   * @param id - Loan application id.
   * @throws {EntityNotFound} - Loan application not found.
   * @returns {LoanApplication} - Loan application.
   */
  async getLoanApplication(
    id: string,
  ): AsyncResult<LoanApplication, EntityNotFound> {
    const loanApplication = await this.loanApplicationRepository.findById(id);

    if (!loanApplication) {
      return Error(EntityNotFound('Loan Application'));
    }

    return Success(loanApplication);
  }

  /**
   * Creates a new loan application, evaluates eligibility, and assigns a crime grade.
   * @param payload - Requested loan application details.
   * @throws {GeocodeError | CrimeFetchError} - Unable to geocode the address or Failed to fetch crime data.
   * @returns {LoanApplication} - Loan application
   */
  async createLoanApplication(
    payload: CreateLoanApplicationPayload,
  ): AsyncResult<LoanApplication, GeocodeError | CrimeFetchError> {
    const { eligible, reason } = this.evaluateEligibility(payload);

    const crimeGradeResult = await this.crimeAgentService.getCrimeGrade(
      payload.applicantAddress,
    );

    if (isErr(crimeGradeResult)) {
      return Error(crimeGradeResult.error);
    }

    const loanApplication = await this.loanApplicationRepository.create({
      applicantName: payload.applicantName,
      creditScore: payload.creditScore,
      monthlyIncome: payload.monthlyIncome,
      requestedAmount: payload.requestedAmount,
      loanTermMonths: payload.loanTermMonths,
      eligible,
      reason,
      crimeGrade: crimeGradeResult.value.grade,
    });

    return Success(loanApplication);
  }

  /**
   * Evaluates the eligibility of the applicant based on business rules.
   * @param payload - Requested loan application details.
   * @returns {EligibilityResult} - Evaluation result: eligible true/false and the reason
   */
  evaluateEligibility(
    payload: CreateLoanApplicationPayload,
  ): EligibilityResult {
    const MIN_CREDIT_SCORE = Number(process.env.MIN_CREDIT_SCORE) || 700;
    const INCOME_MULTIPLIER = Number(process.env.INCOME_MULTIPLIER) || 1.5;

    if (payload.creditScore < MIN_CREDIT_SCORE) {
      return {
        eligible: false,
        reason: `Credit score too low`,
      };
    }

    const requiredIncome =
      (payload.requestedAmount / payload.loanTermMonths) * INCOME_MULTIPLIER;
    if (payload.monthlyIncome <= requiredIncome) {
      return {
        eligible: false,
        reason: `Monthly income too low`,
      };
    }

    return { eligible: true, reason: 'Passed all checks' };
  }
}
