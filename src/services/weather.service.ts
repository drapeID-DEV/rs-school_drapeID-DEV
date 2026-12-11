import type { GeocodingLocation } from '../shared/types/api.types';
import type { Weather } from '../shared/types/city.types';
import { isGeocodingResponse, isForecastResponse } from '../shared/guards/api.guards';
import { ApiError } from '../shared/errors/api.error';

const parseResponse = async (response: Response): Promise<unknown> => {
  try {
    return await response.json();
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      throw new ApiError('Unable to parse API response', 'INVALID_RESPONSE');
    }

    throw error;
  }
};

export const fetchCityCoordinates = async (
  city: string,
  signal: AbortSignal,
): Promise<GeocodingLocation | null> => {
  const params = new URLSearchParams({
    name: city,
    count: '1',
    language: 'en',
    format: 'json',
  });

  const url = `https://geocoding-api.open-meteo.com/v1/search?${params}`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new ApiError('Failed to fetch city coordinates', 'HTTP_ERROR', response.status);
  }

  const data = await parseResponse(response);

  if (!isGeocodingResponse(data)) {
    throw new ApiError('Invalid geocoding response', 'INVALID_RESPONSE');
  }

  return data.results?.[0] ?? null;
};

export const fetchWeather = async (
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<Weather> => {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: 'temperature_2m,weather_code',
    temperature_unit: 'celsius',
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params}`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new ApiError('Failed to fetch weather data', 'HTTP_ERROR', response.status);
  }

  const data = await parseResponse(response);

  if (!isForecastResponse(data)) {
    throw new ApiError('Invalid forecast response', 'INVALID_RESPONSE');
  }

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
};
