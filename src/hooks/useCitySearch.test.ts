import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCitySearch } from './useCitySearch';
import { fetchCityCoordinates, fetchWeather } from '../services/weather.service';
import type { GeocodingLocation } from '../shared/types/api.types';
import type { Weather } from '../shared/types/city.types';

vi.mock('../services/weather.service', () => ({
  fetchCityCoordinates: vi.fn(),
  fetchWeather: vi.fn(),
}));

const fetchCityCoordinatesMock = vi.mocked(fetchCityCoordinates);
const fetchWeatherMock = vi.mocked(fetchWeather);

const location: GeocodingLocation = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  country: 'Germany',
};

const weather: Weather = {
  tempC: 20,
  code: 0,
  fetchedAt: 1000,
};

describe('useCitySearch', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('initializes with idle status and no result', () => {
    const { result } = renderHook(() => useCitySearch());

    expect(result.current.status).toBe('idle');
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeUndefined();

    expect(fetchCityCoordinatesMock).not.toHaveBeenCalled();
    expect(fetchWeatherMock).not.toHaveBeenCalled();
  });

  it.each(['', '   '])('ignores an empty search query: "%s"', (city) => {
    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search(city, 'metric');
    });

    expect(result.current.status).toBe('idle');
    expect(fetchCityCoordinatesMock).not.toHaveBeenCalled();
  });

  it('sets loading status when a search starts', () => {
    fetchCityCoordinatesMock.mockImplementation(() => new Promise(() => {}));

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    expect(result.current.status).toBe('loading');
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeUndefined();
  });

  it('trims the city name before searching', async () => {
    fetchCityCoordinatesMock.mockResolvedValueOnce(location);
    fetchWeatherMock.mockResolvedValueOnce(weather);

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('  Berlin  ', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(fetchCityCoordinatesMock).toHaveBeenCalledWith('Berlin', expect.any(AbortSignal));
  });

  it('returns weather data after a successful search', async () => {
    fetchCityCoordinatesMock.mockResolvedValueOnce(location);
    fetchWeatherMock.mockResolvedValueOnce(weather);

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(result.current.result).toEqual({
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      units: 'metric',
      weather,
    });

    expect(result.current.error).toBeUndefined();

    expect(fetchWeatherMock).toHaveBeenCalledWith(52.52, 13.41, expect.any(AbortSignal));

    expect(fetchCityCoordinatesMock).toHaveBeenCalledTimes(1);
    expect(fetchWeatherMock).toHaveBeenCalledTimes(1);
  });

  it('preserves the selected imperial units', async () => {
    fetchCityCoordinatesMock.mockResolvedValueOnce(location);
    fetchWeatherMock.mockResolvedValueOnce(weather);

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Berlin', 'imperial');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(result.current.result?.units).toBe('imperial');
    expect(result.current.result?.weather.tempC).toBe(20);
  });

  it('handles a city that cannot be found', async () => {
    fetchCityCoordinatesMock.mockResolvedValueOnce(null);

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Unknown city', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    expect(result.current.error).toBe('City not found. Please check the spelling.');

    expect(result.current.result).toBeNull();
    expect(fetchWeatherMock).not.toHaveBeenCalled();
  });

  it('handles a geocoding request failure', async () => {
    fetchCityCoordinatesMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    expect(result.current.error).toBe('Unable to connect. Please check your internet connection.');

    expect(result.current.result).toBeNull();
    expect(fetchWeatherMock).not.toHaveBeenCalled();
  });

  it('handles a weather request failure', async () => {
    fetchCityCoordinatesMock.mockResolvedValueOnce(location);
    fetchWeatherMock.mockRejectedValueOnce(new Error('Unexpected error'));

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    expect(result.current.error).toBe('Something went wrong. Please try again.');

    expect(result.current.result).toBeNull();
  });

  it('clears the previous error when a new search starts', async () => {
    fetchCityCoordinatesMock.mockResolvedValueOnce(null);

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Unknown city', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    fetchCityCoordinatesMock.mockImplementationOnce(() => new Promise(() => {}));

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    expect(result.current.status).toBe('loading');
    expect(result.current.error).toBeUndefined();
  });

  it('clears the previous result when a new search starts', async () => {
    fetchCityCoordinatesMock.mockResolvedValueOnce(location);
    fetchWeatherMock.mockResolvedValueOnce(weather);

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    fetchCityCoordinatesMock.mockImplementationOnce(() => new Promise(() => {}));

    act(() => {
      result.current.search('London', 'metric');
    });

    expect(result.current.status).toBe('loading');
    expect(result.current.result).toBeNull();
  });

  it('aborts an ongoing request when unmounted', () => {
    fetchCityCoordinatesMock.mockImplementation(() => new Promise(() => {}));

    const { result, unmount } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    const signal = fetchCityCoordinatesMock.mock.calls[0]?.[1];

    expect(signal?.aborted).toBe(false);

    unmount();

    expect(signal?.aborted).toBe(true);
  });

  it('ignores a geocoding response from an aborted search', async () => {
    let resolveFirstRequest!: (value: GeocodingLocation | null) => void;

    fetchCityCoordinatesMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFirstRequest = resolve;
        }),
    );

    const secondLocation: GeocodingLocation = {
      name: 'London',
      latitude: 51.51,
      longitude: -0.12,
    };

    fetchCityCoordinatesMock.mockResolvedValueOnce(secondLocation);
    fetchWeatherMock.mockResolvedValueOnce(weather);

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    const firstSignal = fetchCityCoordinatesMock.mock.calls[0]?.[1];

    act(() => {
      result.current.search('London', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(firstSignal?.aborted).toBe(true);

    await act(async () => {
      resolveFirstRequest(location);
      await Promise.resolve();
    });

    expect(result.current.result?.name).toBe('London');
    expect(fetchWeatherMock).toHaveBeenCalledTimes(1);
  });

  it('ignores a weather response from an aborted search', async () => {
    let resolveFirstWeather!: (value: Weather) => void;

    fetchCityCoordinatesMock.mockResolvedValueOnce(location);

    fetchWeatherMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFirstWeather = resolve;
        }),
    );

    const secondLocation: GeocodingLocation = {
      name: 'London',
      latitude: 51.51,
      longitude: -0.12,
    };

    const secondWeather: Weather = {
      tempC: 10,
      code: 3,
      fetchedAt: 2000,
    };

    fetchCityCoordinatesMock.mockResolvedValueOnce(secondLocation);
    fetchWeatherMock.mockResolvedValueOnce(secondWeather);

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    await waitFor(() => {
      expect(fetchWeatherMock).toHaveBeenCalledTimes(1);
    });

    const firstSignal = fetchWeatherMock.mock.calls[0]?.[2];

    act(() => {
      result.current.search('London', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(firstSignal?.aborted).toBe(true);

    await act(async () => {
      resolveFirstWeather(weather);
      await Promise.resolve();
    });

    expect(result.current.result?.name).toBe('London');
    expect(result.current.result?.weather).toEqual(secondWeather);
  });

  it('ignores errors from aborted requests', async () => {
    let rejectFirstRequest!: (reason: unknown) => void;

    fetchCityCoordinatesMock.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectFirstRequest = reject;
        }),
    );

    fetchCityCoordinatesMock.mockResolvedValueOnce(location);
    fetchWeatherMock.mockResolvedValueOnce(weather);

    const { result } = renderHook(() => useCitySearch());

    act(() => {
      result.current.search('London', 'metric');
    });

    act(() => {
      result.current.search('Berlin', 'metric');
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    await act(async () => {
      rejectFirstRequest(new DOMException('Request aborted', 'AbortError'));
      await Promise.resolve();
    });

    expect(result.current.status).toBe('success');
    expect(result.current.error).toBeUndefined();
    expect(result.current.result?.name).toBe('Berlin');
  });
});
