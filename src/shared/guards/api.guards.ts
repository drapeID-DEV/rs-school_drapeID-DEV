import type { GeocodingLocation, GeocodingResponse, ForecastResponse } from '../types/api.types';
import { isFiniteNumber, isObject } from './common.guards';

export const isGeocodingLocation = (value: unknown): value is GeocodingLocation => {
  return (
    isObject(value) &&
    typeof value.name === 'string' &&
    isFiniteNumber(value.latitude) &&
    isFiniteNumber(value.longitude) &&
    (value.country === undefined || typeof value.country === 'string')
  );
};

export const isGeocodingResponse = (value: unknown): value is GeocodingResponse => {
  if (!isObject(value)) return false;

  if (!('results' in value)) return true;

  return Array.isArray(value.results) && value.results.every(isGeocodingLocation);
};

export const isForecastResponse = (value: unknown): value is ForecastResponse => {
  return (
    isObject(value) &&
    isObject(value.current) &&
    isFiniteNumber(value.current.temperature_2m) &&
    isFiniteNumber(value.current.weather_code)
  );
};
