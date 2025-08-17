import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreteLoandApplicationRequestDTO {
  @IsNotEmpty({
    context: {
      priority: 1,
      translationKey: 'isNotEmpty',
      args: { property: 'Applicant Name' },
    },
  })
  @IsString({
    context: {
      priority: 2,
      translationKey: 'isString',
      args: { property: 'Applicant Name' },
    },
  })
  readonly applicantName: string;

  @IsNotEmpty({
    context: {
      priority: 1,
      translationKey: 'isNotEmpty',
      args: { property: 'Applicant Address' },
    },
  })
  @IsString({
    context: {
      priority: 2,
      translationKey: 'isString',
      args: { property: 'Applicant Address' },
    },
  })
  readonly applicantAddress: string;

  @IsNumber(
    {
      allowNaN: false,
      allowInfinity: false,
    },
    {
      context: {
        priority: 1,
        translationKey: 'isNumber',
        args: { property: 'Credit Score' },
      },
    },
  )
  readonly creditScore: number;

  @IsNumber(
    {
      allowNaN: false,
      allowInfinity: false,
    },
    {
      context: {
        priority: 1,
        translationKey: 'isNumber',
        args: { property: 'Monthly Income' },
      },
    },
  )
  readonly monthlyIncome: number;

  @IsNumber(
    {
      allowNaN: false,
      allowInfinity: false,
    },
    {
      context: {
        priority: 1,
        translationKey: 'isNumber',
        args: { property: 'Requested Amount' },
      },
    },
  )
  readonly requestedAmount: number;

  @IsNumber(
    {
      allowNaN: false,
      allowInfinity: false,
    },
    {
      context: {
        priority: 1,
        translationKey: 'isNumber',
        args: { property: 'Loan Term Months' },
      },
    },
  )
  readonly loanTermMonths: number;
}
