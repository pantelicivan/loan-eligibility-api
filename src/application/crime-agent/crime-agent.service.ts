import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

// Contracts
import { CrimeGradeResponse } from './contracts/crime-agent.contracts';

// Async Results
import {
  AsyncResult,
  Success,
  Error,
} from '../../infrastructure/core/results/errors/result';

// Errors
import {
  CrimeFetchError,
  GeocodeError,
} from './static/results/crime-agent.errors';

@Injectable()
export class CrimeAgentService {
  private geoInstance: AxiosInstance;
  private crimeInstance: AxiosInstance;
  private response!: any;

  constructor() {
    this.geoInstance = axios.create({
      baseURL: process.env.GEOCODING_API,
    });
    this.crimeInstance = axios.create({
      baseURL: process.env.CRIMEOMETER_API_BASE,
    });
  }

  /**
   * Gets the crime grade for a given address.
   *
   * Workflow:
   * 1. Geocodes the address to get latitude and longitude.
   * 2. Queries Crimeometer API for crime statistics.
   * 3. Calculates a crime grade (1-5) based on total incidents.
   * 4. Returns a mock response if any step fails.
   * @throws { GeocodeError | CrimeFetchError } - Unable to geocode the address or Failed to fetch crime data.
   * @param  address - The address to evaluate.
   * @returns {AsyncResult<CrimeGradeResponse, GeocodeError | CrimeFetchError>}
   *          Success with crime grade and total incidents, or error object.
   */
  async getCrimeGrade(
    address: string,
  ): AsyncResult<CrimeGradeResponse, GeocodeError | CrimeFetchError> {
    try {
      const geoRes = await this.geoInstance.get('/search', {
        params: { q: address, format: 'json', limit: 1 },
      });

      if (!Array.isArray(geoRes.data) || geoRes.data.length === 0) {
        return Error(GeocodeError());
      }

      const { lat, lon } = geoRes.data[0];

      const now = new Date();
      const startOfYear = new Date(now.getFullYear(), 0, 1).toISOString();
      const endOfYear = new Date(
        now.getFullYear(),
        11,
        31,
        23,
        59,
        59,
      ).toISOString();

      const crimeRes = await this.crimeInstance.get('/v1/incidents/stats', {
        headers: { 'x-api-key': process.env.CRIMEOMETER_API_KEY },
        params: {
          lat: parseFloat(lat),
          lon: parseFloat(lon),
          distance: '5mi',
          datetime_ini: startOfYear,
          datetime_end: endOfYear,
          source: 1,
        },
      });

      if (!Array.isArray(crimeRes.data) || crimeRes.data.length === 0) {
        return Error(CrimeFetchError());
      }

      this.response = crimeRes.data[0];

      return Success(this.toCrimeGrade());
    } catch (err) {
      console.warn('CrimeAgentService failed, returning mock data');

      const mockResponse: CrimeGradeResponse = {
        grade: 1,
        totalIncidents: 500,
      };

      return Success(mockResponse);
    }
  }

  /**
   * Converts raw API response to a uniform CrimeGradeResponse.
   * @returns {CrimeGradeResponse} - Contains grade (1-5) and total incidents.
   */
  private toCrimeGrade(): CrimeGradeResponse {
    const total = this.response.total_incidents ?? 0;

    const grade =
      total < 100
        ? 1
        : total < 500
          ? 2
          : total < 1000
            ? 3
            : total < 2000
              ? 4
              : 5;

    return { grade, totalIncidents: total };
  }
}
