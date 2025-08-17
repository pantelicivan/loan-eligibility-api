import { ErrorObject } from '../../../infrastructure/core/results/errors/result';

export type UnknownError = ErrorObject<'unknownError'>;
export function UnknownError(): UnknownError {
  return {
    code: 'unknownError',
    message: 'Request completely failed.',
  };
}

export type EntityNotFound = ErrorObject<'entityNotFound'>;
export function EntityNotFound(entity = 'Entity'): EntityNotFound {
  return {
    code: 'entityNotFound',
    message: `${entity} not found.`,
    args: {
      entity,
    },
  };
}
