import { useEffect, useState } from 'react';
import type { ISearchQuery, TUnit } from '../shared/types/search.types';
import type { Status, WeatherResult } from '../shared/types/city.types';
import { fetchCityCoordinates, fetchWeather } from '../services/weather.service';
import { getErrorMessage } from '../shared/utils/error.utils';

export const useCitySearch = () => {
  const [query, setQuery] = useState<ISearchQuery | null>(null);
  const [result, setResult] = useState<WeatherResult | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string>();

  const search = (city: string, units: TUnit) => {
    const trimmedCity = city.trim();

    if (!trimmedCity) return;

    setQuery({
      city: trimmedCity,
      units,
    });
  };

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const { signal } = controller;

    const loadWeather = async () => {
      setStatus('loading');
      setResult(null);
      setError(undefined);

      try {
        const city = await fetchCityCoordinates(query.city, signal);
        if (signal.aborted) return;

        if (!city) {
          setError('City not found. Please check the spelling.');
          setStatus('error');
          return;
        }

        const weather = await fetchWeather(city.latitude, city.longitude, signal);

        if (signal.aborted) return;

        setResult({
          name: city.name,
          latitude: city.latitude,
          longitude: city.longitude,
          units: query.units,
          weather,
        });

        setStatus('success');
      } catch (caughtError: unknown) {
        if (signal.aborted) return;
        setError(getErrorMessage(caughtError));
        setStatus('error');
      }
    };

    void loadWeather();

    return () => {
      controller.abort();
    };
  }, [query]);

  return {
    result,
    status,
    error,
    search,
  };
};
