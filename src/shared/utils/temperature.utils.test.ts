import { describe, expect, it } from 'vitest';
import { convertTemperature } from './temperature.utils';

describe('convertTemperature', () => {
  describe('metric units', () => {
    it.each([20, 0, -10, 25.5])('preserves %s°C', (tempC) => {
      expect(convertTemperature(tempC, 'metric')).toBe(tempC);
    });
  });

  describe('imperial units', () => {
    it.each([
      [20, 68],
      [0, 32],
      [-10, 14],
      [-40, -40],
      [100, 212],
      [25.5, 77.9],
    ])('converts %s°C to %s°F', (tempC, expected) => {
      expect(convertTemperature(tempC, 'imperial')).toBeCloseTo(expected);
    });
  });
});
