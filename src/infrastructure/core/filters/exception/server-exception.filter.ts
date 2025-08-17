import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';

// Filters
import { HttpExceptionFilter } from './http-exception.filter';
import { HttpExceptionDTO } from './dtos/res/http-exception.dto';

// Errors
import { UnknownError } from '../../../../common/static/results/application.errors';

@Catch()
export class ServerExceptionFilter implements ExceptionFilter {
  constructor(private httpExceptionFilter: HttpExceptionFilter) {}

  /**
   * Catches any exception thrown by the application and formats it for the response.
   * @param exception - Any type of exception
   * @param host - Provides access to parameters passed to handler.
   */
  async catch(exception: any, host: ArgumentsHost): Promise<void> {
    const httpHost = host.switchToHttp();
    const response = httpHost.getResponse<Response>();

    // Handle HTTP Exception.
    if (exception instanceof HttpException) {
      const httpExceptionData =
        await this.httpExceptionFilter.handleHttpException(exception, httpHost);
      response
        .status(httpExceptionData.statusCode)
        .json(new HttpExceptionDTO(httpExceptionData));
      return;
    }
    const unknownError = UnknownError();
    response.status(500).json(
      new HttpExceptionDTO({
        statusCode: 500,
        errorMessage: unknownError.message,
        errorCode: unknownError.code,
        timestamp: new Date(),
      }),
    );
  }
}
