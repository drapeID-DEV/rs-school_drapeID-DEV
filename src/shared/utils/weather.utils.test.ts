import { describe, expect, it } from 'vitest';
import { getWeatherDescription } from './weather.utils';

describe('getWeatherDescription', () => {
  it.each([
    [0, 'Clear sky'],
    [1, 'Mostly clear'],
    [2, 'Partly cloudy'],
    [3, 'Overcast'],
    [45, 'Fog'],
    [61, 'Light rain'],
    [71, 'Light snow'],
    [95, 'Thunderstorm'],
  ])('returns the correct description for code %s', (code, expected) => {
    expect(getWeatherDescription(code)).toBe(expected);
  });

  it.each([-1, 999])('returns a fallback for unknown code %s', (code) => {
    expect(getWeatherDescription(code)).toBe('Unknown weather condition');
  });
});
