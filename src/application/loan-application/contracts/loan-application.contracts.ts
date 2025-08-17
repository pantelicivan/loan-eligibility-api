export type CreateLoanApplicationPayload = {
  applicantName: string;
  applicantAddress: string;
  creditScore: number;
  monthlyIncome: number;
  requestedAmount: number;
  loanTermMonths: number;
};

export interface EligibilityResult {
  eligible: boolean;
  reason: string;
}
