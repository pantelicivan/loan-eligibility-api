import { Test, TestingModule } from '@nestjs/testing';

// Services
import { LoanApplicationService } from './loan-application.service';
import { CrimeAgentService } from '../crime-agent/crime-agent.service';

// Entities
import { LoanApplication } from '../../database/entities';

// Repositories
import { LoanApplicationRepository } from '../../database/repositories';

// Async Results
import {
  isOK,
  isErr,
  Success,
  Error,
} from '../../infrastructure/core/results/errors/result';

// Errors
import { EntityNotFound } from '../../common/static/results/application.errors';
import { GeocodeError } from '../crime-agent/static/results/crime-agent.errors';

describe('LoanApplicationService', () => {
  let service: LoanApplicationService;

  const mockRepository = {
    findById: jest.fn(),
    create: jest.fn(),
  };

  const mockCrimeAgentService = {
    getCrimeGrade: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoanApplicationService,
        CrimeAgentService,
        { provide: CrimeAgentService, useValue: mockCrimeAgentService },
        {
          provide: LoanApplicationRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<LoanApplicationService>(LoanApplicationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    delete process.env.MIN_CREDIT_SCORE;
    delete process.env.INCOME_MULTIPLIER;
  });

  describe('evaluateEligibility', () => {
    it('should return ineligible if credit score is too low', () => {
      const payload = {
        applicantName: 'Ivan Pantelic',
        applicantAddress: '1600 Pennsylvania Ave NW, Washington, DC 20500',
        creditScore: 650,
        monthlyIncome: 5000,
        requestedAmount: 100000,
        loanTermMonths: 24,
      };
      const result = service.evaluateEligibility(payload);
      expect(result.eligible).toBe(false);
      expect(result.reason).toBe('Credit score too low');
    });

    it('should return ineligible if monthly income is too low', () => {
      const payload = {
        applicantName: 'Ivan Pantelic',
        applicantAddress: '1600 Pennsylvania Ave NW, Washington, DC 20500',
        creditScore: 720,
        monthlyIncome: 3000,
        requestedAmount: 100000,
        loanTermMonths: 24,
      };
      const result = service.evaluateEligibility(payload);
      expect(result.eligible).toBe(false);
      expect(result.reason).toBe('Monthly income too low');
    });

    it('should return eligible if credit score and income are sufficient', () => {
      const payload = {
        applicantName: 'Ivan Pantelic',
        applicantAddress: '1600 Pennsylvania Ave NW, Washington, DC 20500',
        creditScore: 720,
        monthlyIncome: 7000,
        requestedAmount: 100000,
        loanTermMonths: 24,
      };
      const result = service.evaluateEligibility(payload);
      expect(result.eligible).toBe(true);
      expect(result.reason).toBe('Passed all checks');
    });
  });

  describe('getLoanApplication', () => {
    it('should return loan application if found', async () => {
      const loan: LoanApplication = {
        id: '7d9d7646-92fb-4c94-baa4-5373e24fdb2b',
        applicantName: 'Ivan Pantelic',
        creditScore: 720,
        monthlyIncome: 5000,
        requestedAmount: 100000,
        loanTermMonths: 24,
        eligible: true,
        reason: 'Passed all checks',
        crimeGrade: 1,
      } as LoanApplication;
      mockRepository.findById.mockResolvedValue(loan);

      const result = await service.getLoanApplication(
        '7d9d7646-92fb-4c94-baa4-5373e24fdb2b',
      );

      expect(isOK(result)).toBe(true);
      if (isOK(result)) {
        expect(result.value).toEqual(loan);
      }
      expect(mockRepository.findById).toHaveBeenCalledWith(
        '7d9d7646-92fb-4c94-baa4-5373e24fdb2b',
      );
    });

    it('should return error if loan application not found', async () => {
      mockRepository.findById.mockResolvedValue(null);

      const result = await service.getLoanApplication('2');

      expect(isErr(result)).toBe(true);
      if (isErr(result)) {
        expect(result.error.message).toBe(
          EntityNotFound('Loan Application').message,
        );
      }
    });
  });

  describe('createLoanApplication', () => {
    it('should create loan application with eligibility result', async () => {
      const payload = {
        applicantName: 'Ivan Pantelic',
        applicantAddress: '1600 Pennsylvania Ave NW, Washington, DC 20500',
        creditScore: 720,
        monthlyIncome: 7000,
        requestedAmount: 100000,
        loanTermMonths: 24,
      };

      const crimeGradeResponse = { grade: 1, totalIncidents: 500 };
      mockCrimeAgentService.getCrimeGrade.mockResolvedValue(
        Success(crimeGradeResponse),
      );

      const createdLoan: LoanApplication = {
        id: '4e892041-5e17-4a94-bf5a-0957686f0345',
        applicantName: payload.applicantName,
        creditScore: payload.creditScore,
        monthlyIncome: payload.monthlyIncome,
        requestedAmount: payload.requestedAmount,
        loanTermMonths: payload.loanTermMonths,
        eligible: true,
        reason: 'Passed all checks',
        crimeGrade: crimeGradeResponse.grade,
      } as LoanApplication;

      mockRepository.create.mockResolvedValue(createdLoan);

      const result = await service.createLoanApplication(payload);

      expect(isOK(result)).toBe(true);
      if (isOK(result)) {
        expect(result.value).toEqual(createdLoan);
      }

      expect(mockRepository.create).toHaveBeenCalledWith({
        applicantName: payload.applicantName,
        creditScore: payload.creditScore,
        monthlyIncome: payload.monthlyIncome,
        requestedAmount: payload.requestedAmount,
        loanTermMonths: payload.loanTermMonths,
        eligible: true,
        reason: 'Passed all checks',
        crimeGrade: crimeGradeResponse.grade,
      });
    });

    it('should return Error if crime grade fetch fails', async () => {
      const payload = {
        applicantName: 'Ivan Pantelic',
        applicantAddress: 'Invalid Address',
        creditScore: 720,
        monthlyIncome: 7000,
        requestedAmount: 100000,
        loanTermMonths: 24,
      };

      mockCrimeAgentService.getCrimeGrade.mockResolvedValue(
        Error(GeocodeError()),
      );

      const result = await service.createLoanApplication(payload);

      expect(isErr(result)).toBe(true);

      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });
});
