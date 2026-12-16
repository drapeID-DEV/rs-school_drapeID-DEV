export interface GeocodingLocation {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingResponse {
  results?: GeocodingLocation[];
}

export interface ForecastResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
}
