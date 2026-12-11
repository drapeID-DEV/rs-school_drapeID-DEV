import type { TUnit } from './search.types';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export type Weather = NonNullable<SavedLocation['weather']>;

export interface WeatherResult {
  name: string;
  latitude: number;
  longitude: number;
  units: TUnit;
  weather: Weather;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: TUnit;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}
