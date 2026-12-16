import type { SavedLocation, Weather } from '../types/city.types';
import { isFiniteNumber, isObject } from './common.guards';

function isWeather(value: unknown): value is Weather {
  return (
    isObject(value) &&
    isFiniteNumber(value.tempC) &&
    isFiniteNumber(value.code) &&
    isFiniteNumber(value.fetchedAt)
  );
}

function isSavedLocation(value: unknown): value is SavedLocation {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isFiniteNumber(value.latitude) &&
    isFiniteNumber(value.longitude) &&
    (value.units === 'metric' || value.units === 'imperial') &&
    (value.status === 'idle' ||
      value.status === 'loading' ||
      value.status === 'success' ||
      value.status === 'error') &&
    (value.weather === undefined || isWeather(value.weather)) &&
    (value.error === undefined || typeof value.error === 'string')
  );
}

export function isSavedLocations(value: unknown): value is SavedLocation[] {
  return Array.isArray(value) && value.every(isSavedLocation);
}
