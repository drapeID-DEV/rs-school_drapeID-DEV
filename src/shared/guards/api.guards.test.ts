import { describe, expect, it } from 'vitest';
import { isGeocodingLocation, isGeocodingResponse, isForecastResponse } from './api.guards';

const validLocation = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  country: 'Germany',
};

const validForecast = {
  current: {
    temperature_2m: 20,
    weather_code: 0,
  },
};

describe('isGeocodingLocation', () => {
  it('accepts a valid location', () => {
    expect(isGeocodingLocation(validLocation)).toBe(true);
  });

  it('accepts a location without an optional country', () => {
    expect(
      isGeocodingLocation({
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.41,
      }),
    ).toBe(true);
  });

  it.each([
    { ...validLocation, name: undefined },
    { ...validLocation, name: 123 },
    { ...validLocation, latitude: undefined },
    { ...validLocation, latitude: '52.52' },
    { ...validLocation, latitude: NaN },
    { ...validLocation, latitude: Infinity },
    { ...validLocation, longitude: undefined },
    { ...validLocation, longitude: '13.41' },
    { ...validLocation, longitude: NaN },
    { ...validLocation, country: 123 },
    { ...validLocation, country: null },
  ])('rejects an invalid location: %j', (value) => {
    expect(isGeocodingLocation(value)).toBe(false);
  });

  it.each([null, undefined, [], 'Berlin', 123, {}])('rejects invalid input: %j', (value) => {
    expect(isGeocodingLocation(value)).toBe(false);
  });
});

describe('isGeocodingResponse', () => {
  it('accepts a response with valid locations', () => {
    expect(
      isGeocodingResponse({
        results: [validLocation],
      }),
    ).toBe(true);
  });

  it('accepts a response with an empty results array', () => {
    expect(isGeocodingResponse({ results: [] })).toBe(true);
  });

  it('accepts a response without results', () => {
    expect(isGeocodingResponse({})).toBe(true);
  });

  it('rejects a response containing an invalid location', () => {
    expect(
      isGeocodingResponse({
        results: [validLocation, { name: 'Invalid location' }],
      }),
    ).toBe(false);
  });

  it.each([
    { results: null },
    { results: undefined },
    { results: {} },
    { results: 'Berlin' },
    { results: 123 },
  ])('rejects invalid results: %j', (value) => {
    expect(isGeocodingResponse(value)).toBe(false);
  });

  it.each([null, undefined, [], 'response', 123])('rejects invalid response: %j', (value) => {
    expect(isGeocodingResponse(value)).toBe(false);
  });
});

describe('isForecastResponse', () => {
  it('accepts a valid forecast response', () => {
    expect(isForecastResponse(validForecast)).toBe(true);
  });

  it.each([0, -10, 25.5])('accepts a valid temperature: %s', (temperature) => {
    expect(
      isForecastResponse({
        current: {
          temperature_2m: temperature,
          weather_code: 0,
        },
      }),
    ).toBe(true);
  });

  it.each([
    {},
    { current: null },
    { current: undefined },
    { current: [] },
    { current: 'weather' },
    { current: { weather_code: 0 } },
    { current: { temperature_2m: 20 } },
    { current: { temperature_2m: '20', weather_code: 0 } },
    { current: { temperature_2m: NaN, weather_code: 0 } },
    { current: { temperature_2m: Infinity, weather_code: 0 } },
    { current: { temperature_2m: 20, weather_code: '0' } },
    { current: { temperature_2m: 20, weather_code: NaN } },
  ])('rejects an invalid forecast: %j', (value) => {
    expect(isForecastResponse(value)).toBe(false);
  });

  it.each([null, undefined, [], 'forecast', 123])('rejects invalid input: %j', (value) => {
    expect(isForecastResponse(value)).toBe(false);
  });
});
