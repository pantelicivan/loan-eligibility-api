import { Injectable } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { snakeCase } from 'snake-case';

// Contracts
import {
  FieldError,
  SingleLevelErrors,
} from './exception/contracts/exception.contracts';

@Injectable()
export class ValidationExceptionFilter {
  /**
   * Formats validation errors in a single level manner.
   * Single level errors indicate that every error key is an error message string.
   * Example:
   * {
   *   "errors": {
   *      "account.name": "Name should not be empty.",
   *      "account.location.longitude": "Longitude should not be empty"
   *   }
   * }
   * @param validationErrors - Validation errors.
   * @returns - Validation errors nested object.
   */
  formatSingleLevelErrors(
    validationErrors: ValidationError[],
  ): SingleLevelErrors {
    const formattedErrors: SingleLevelErrors = {};
    validationErrors.map(async (validationError: ValidationError) =>
      this.extractSingleLevelError(
        formattedErrors,
        validationError,
        snakeCase(validationError.property),
      ),
    );
    return formattedErrors;
  }

  /**
   * Returns first validation error message.
   * @param errors - Formatted validation errors.
   * @returns First validation error message.
   */
  getFirstErrorMessage(errors: Record<string, any>): string {
    const keys = Object.keys(errors);
    const error = errors[keys[0]];
    if (typeof error === 'string') {
      return error;
    }
    if (typeof error === 'object') {
      return this.getFirstErrorMessage(error);
    }
    return 'Validation error.';
  }

  /**
   * Recursively extracts a single level error message from the given validation error.
   * @param formattedErrors - Errors object.
   * @param validationError - Validation error.
   * @param baseErrorPath - Path to error message.
   */
  private extractSingleLevelError(
    formattedErrors: Record<string, string>,
    validationError: ValidationError,
    baseErrorPath: string,
  ): void {
    if (validationError.children && validationError.children.length > 0) {
      validationError.children.map((childValidationError: ValidationError) => {
        const propertyName = snakeCase(childValidationError.property);
        let errorPath = baseErrorPath;
        // Only append the error path if it does not include the property's name.
        if (!errorPath.includes(propertyName)) {
          errorPath = `${errorPath}.${propertyName}`;
        }
        return this.extractSingleLevelError(
          formattedErrors,
          childValidationError,
          errorPath,
        );
      });
      return;
    }

    formattedErrors[baseErrorPath] = this.getErrorMessage(validationError);
  }

  /**
   * Gets the first validation error message.
   * @param validation - Validation error.
   * @returns Error message.
   */
  private getErrorMessage(validation: ValidationError): string {
    const { constraints } = validation;
    if (!constraints) return 'Unknown error';
    return constraints[Object.keys(constraints)[0]];
  }

  /**
   * Build field errors from the single level formatted errors.
   * @param errors - Single level formatted errors.
   * @returns Field errors.
   */
  buildFieldErrors(errors: SingleLevelErrors): FieldError[] {
    const fields = Object.keys(errors);
    const fieldErrors: FieldError[] = [];
    for (const field of fields) {
      fieldErrors.push({ error: errors[field] });
    }
    return fieldErrors;
  }
}
