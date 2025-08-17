import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiTags,
} from '@nestjs/swagger';

// Services
import { LoanApplicationService } from './loan-application.service';

// Filters
import { HttpExceptionDTO } from '../../infrastructure/core/filters/exception/dtos/res/http-exception.dto';

// Guards
import { ApiKeyGuard } from '../../infrastructure/core/guards/api-key.guard';

// Request DTOs
import { CreteLoandApplicationRequestDTO } from './dtos/req';

// Response DTOs
import { LoanApplicationResponseDTO } from './dtos/res';
import { isErr } from '../../infrastructure/core/results/errors/result';
import {
  CrimeFetchError,
  GeocodeError,
} from '../crime-agent/static/results/crime-agent.errors';

@ApiTags('Loan Applications')
@Controller('/loan-applications')
@UseGuards(ApiKeyGuard)
export class LoanApplicationController {
  constructor(
    private readonly loanApplicationsService: LoanApplicationService,
  ) {}

  /**
   * Returns the loan application by the given id.
   * @param id - Loan Application id.
   * @throws {NotFoundException} - Loan application not found.
   * @returns Loan application.
   */
  @Get('/:id')
  @ApiNotFoundResponse({
    description: 'Loan Application not found.',
    type: HttpExceptionDTO,
  })
  async getLoanApplication(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<LoanApplicationResponseDTO> {
    const loanApplicationResult =
      await this.loanApplicationsService.getLoanApplication(id);

    if (isErr(loanApplicationResult)) {
      throw new NotFoundException(loanApplicationResult.error);
    }

    return new LoanApplicationResponseDTO(loanApplicationResult.value);
  }

  /**
   * Creates loan application.
   * @param payload - Loan application creation payload.
   * @throws {BadRequestException} - Unable to geocode the address or Failed to fetch crime data.
   * @returns - Created loan application.
   */
  @Post()
  @ApiBadRequestResponse({
    description: 'Unable to geocode the address or Failed to fetch crime data.',
    type: HttpExceptionDTO,
  })
  async createLoanApplication(
    @Body() payload: CreteLoandApplicationRequestDTO,
  ): Promise<LoanApplicationResponseDTO> {
    const loanApplicationResult =
      await this.loanApplicationsService.createLoanApplication(payload);

    if (isErr(loanApplicationResult)) {
      switch (loanApplicationResult.error.code) {
        case GeocodeError().code:
        case CrimeFetchError().code:
          throw new BadRequestException(loanApplicationResult.error);
      }
    }

    return new LoanApplicationResponseDTO(loanApplicationResult.value);
  }
}
