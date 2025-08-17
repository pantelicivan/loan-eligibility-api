// Entities
import { LoanApplication } from '../../../../database/entities';

export class LoanApplicationDTO {
  id: string;
  applicantName: string;
  eligible: boolean;
  reason: string;
  creditScore: number;
  monthlyIncome: number;
  requestedAmount: number;
  loanTermMonths: number;
  crimeGrade: number;

  constructor(loanApplication: LoanApplication) {
    this.id = loanApplication.id;
    this.applicantName = loanApplication.applicantName;
    this.eligible = loanApplication.eligible;
    this.reason = loanApplication.reason;
    this.creditScore = loanApplication.creditScore;
    this.monthlyIncome = loanApplication.monthlyIncome;
    this.requestedAmount = loanApplication.requestedAmount;
    this.loanTermMonths = loanApplication.loanTermMonths;
    this.crimeGrade = loanApplication.crimeGrade;
  }
}

export class LoanApplicationResponseDTO {
  data: LoanApplicationDTO;

  constructor(loanApplication: LoanApplication) {
    this.data = new LoanApplicationDTO(loanApplication);
  }
}
