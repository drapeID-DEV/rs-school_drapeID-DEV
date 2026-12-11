import { useEffect } from 'react';
import type { SavedLocation, Weather } from '../shared/types/city.types';
import { fetchWeather } from '../services/weather.service';
import { getErrorMessage } from '../shared/utils/error.utils';

export function useLocationRefetch(
  location: SavedLocation,
  onSuccess: (id: string, weather: Weather) => void,
  onError: (id: string, error: string) => void,
) {
  const { id, status, latitude, longitude } = location;

  useEffect(() => {
    if (status !== 'loading') return;

    const controller = new AbortController();
    const { signal } = controller;

    const loadWeather = async () => {
      try {
        const weather = await fetchWeather(latitude, longitude, signal);

        if (signal.aborted) return;

        onSuccess(id, weather);
      } catch (error: unknown) {
        if (signal.aborted) return;
        onError(id, getErrorMessage(error));
      }
    };

    void loadWeather();

    return () => {
      controller.abort();
    };
  }, [status, id, latitude, longitude, onSuccess, onError]);
}
