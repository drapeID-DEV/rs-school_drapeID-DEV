import { describe, expect, it } from 'vitest';
import { isSavedLocations } from './storage.guards';
import type { SavedLocation } from '../types/city.types';

const validLocation: SavedLocation = {
  id: '52.52-13.41-metric',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  status: 'success',
  weather: {
    tempC: 20,
    code: 0,
    fetchedAt: 1000,
  },
};

describe('isSavedLocations', () => {
  it('accepts an empty array', () => {
    expect(isSavedLocations([])).toBe(true);
  });

  it('accepts an array of valid locations', () => {
    expect(isSavedLocations([validLocation])).toBe(true);
  });

  it('accepts a location without optional weather and error', () => {
    expect(
      isSavedLocations([
        {
          ...validLocation,
          weather: undefined,
          error: undefined,
        },
      ]),
    ).toBe(true);
  });

  it.each(['metric', 'imperial'])('accepts %s units', (units) => {
    expect(isSavedLocations([{ ...validLocation, units }])).toBe(true);
  });

  it.each(['idle', 'loading', 'success', 'error'])('accepts %s status', (status) => {
    expect(isSavedLocations([{ ...validLocation, status }])).toBe(true);
  });

  it('accepts a location with an error message', () => {
    expect(
      isSavedLocations([
        {
          ...validLocation,
          status: 'error',
          error: 'Request failed',
        },
      ]),
    ).toBe(true);
  });

  it.each([null, undefined, {}, 'Berlin', 123, true])('rejects non-array input: %j', (value) => {
    expect(isSavedLocations(value)).toBe(false);
  });

  it.each([
    null,
    undefined,
    {},
    'Berlin',
    123,
    { ...validLocation, id: 123 },
    { ...validLocation, name: undefined },
    { ...validLocation, latitude: '52.52' },
    { ...validLocation, latitude: NaN },
    { ...validLocation, longitude: Infinity },
    { ...validLocation, units: 'kelvin' },
    { ...validLocation, status: 'pending' },
    { ...validLocation, error: 123 },
    { ...validLocation, error: null },
  ])('rejects an invalid location: %j', (value) => {
    expect(isSavedLocations([value])).toBe(false);
  });

  it.each([
    null,
    {},
    'weather',
    {
      tempC: '20',
      code: 0,
      fetchedAt: 1000,
    },
    {
      tempC: NaN,
      code: 0,
      fetchedAt: 1000,
    },
    {
      tempC: 20,
      code: '0',
      fetchedAt: 1000,
    },
    {
      tempC: 20,
      code: 0,
      fetchedAt: undefined,
    },
    {
      tempC: 20,
      code: 0,
      fetchedAt: Infinity,
    },
  ])('rejects invalid cached weather: %j', (weather) => {
    expect(isSavedLocations([{ ...validLocation, weather }])).toBe(false);
  });

  it('rejects an array containing at least one invalid location', () => {
    expect(isSavedLocations([validLocation, { ...validLocation, id: null }])).toBe(false);
  });
});
