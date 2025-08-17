// Errors
import { ErrorObject } from '../../../../infrastructure/core/results/errors/result';

export type GeocodeError = ErrorObject<'geocodeError'>;
export function GeocodeError(address?: string): GeocodeError {
  return {
    code: 'geocodeError',
    message: `Unable to geocode the address ${address ? `: ${address}` : ''}.`,
  };
}

export type CrimeFetchError = ErrorObject<'crimeFetchError'>;
export function CrimeFetchError(): CrimeFetchError {
  return {
    code: 'crimeFetchError',
    message: 'Failed to fetch crime data from the API.',
  };
}
