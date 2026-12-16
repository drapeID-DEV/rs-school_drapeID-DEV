import type { TUnit } from '../types/search.types';

export const convertTemperature = (tempC: number, units: TUnit): number => {
  return units === 'metric' ? tempC : (tempC * 9) / 5 + 32;
};
