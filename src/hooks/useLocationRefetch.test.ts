import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocationRefetch } from './useLocationRefetch';
import { fetchWeather } from '../services/weather.service';
import type { SavedLocation, Status, Weather } from '../shared/types/city.types';

vi.mock('../services/weather.service', () => ({
  fetchWeather: vi.fn(),
}));

const fetchWeatherMock = vi.mocked(fetchWeather);

const location: SavedLocation = {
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

const updatedWeather: Weather = {
  tempC: 25,
  code: 2,
  fetchedAt: 2000,
};

const onSuccess = vi.fn<(id: string, weather: Weather) => void>();
const onError = vi.fn<(id: string, error: string) => void>();

describe('useLocationRefetch', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it.each<Status>(['idle', 'success', 'error'])('does not fetch when status is %s', (status) => {
    renderHook(() => useLocationRefetch({ ...location, status }, onSuccess, onError));

    expect(fetchWeatherMock).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it('fetches weather when status changes to loading', async () => {
    fetchWeatherMock.mockResolvedValueOnce(updatedWeather);

    const { rerender } = renderHook(
      ({ savedLocation }) => useLocationRefetch(savedLocation, onSuccess, onError),
      {
        initialProps: {
          savedLocation: location,
        },
      },
    );

    expect(fetchWeatherMock).not.toHaveBeenCalled();

    rerender({
      savedLocation: {
        ...location,
        status: 'loading',
      },
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(location.id, updatedWeather);
    });

    expect(fetchWeatherMock).toHaveBeenCalledWith(
      location.latitude,
      location.longitude,
      expect.any(AbortSignal),
    );

    expect(fetchWeatherMock).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
  });

  it('calls onSuccess with the location ID and fetched weather', async () => {
    fetchWeatherMock.mockResolvedValueOnce(updatedWeather);

    renderHook(() => useLocationRefetch({ ...location, status: 'loading' }, onSuccess, onError));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(location.id, updatedWeather);
    });

    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
  });

  it('calls onError when fetching fails', async () => {
    fetchWeatherMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    renderHook(() => useLocationRefetch({ ...location, status: 'loading' }, onSuccess, onError));

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(
        location.id,
        'Unable to connect. Please check your internet connection.',
      );
    });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('aborts an ongoing request when unmounted', () => {
    fetchWeatherMock.mockImplementation(() => new Promise(() => {}));

    const { unmount } = renderHook(() =>
      useLocationRefetch({ ...location, status: 'loading' }, onSuccess, onError),
    );

    const signal = fetchWeatherMock.mock.calls[0]?.[2];

    expect(signal?.aborted).toBe(false);

    unmount();

    expect(signal?.aborted).toBe(true);
  });

  it('aborts the request when status is no longer loading', () => {
    fetchWeatherMock.mockImplementation(() => new Promise(() => {}));

    const loadingLocation: SavedLocation = {
      ...location,
      status: 'loading',
    };

    const { rerender } = renderHook(
      ({ savedLocation }) => useLocationRefetch(savedLocation, onSuccess, onError),
      {
        initialProps: {
          savedLocation: loadingLocation,
        },
      },
    );

    const signal = fetchWeatherMock.mock.calls[0]?.[2];

    rerender({ savedLocation: location });

    expect(signal?.aborted).toBe(true);
    expect(fetchWeatherMock).toHaveBeenCalledTimes(1);
  });

  it('ignores a successful response after cancellation', async () => {
    let resolveRequest!: (value: Weather) => void;

    fetchWeatherMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    const { unmount } = renderHook(() =>
      useLocationRefetch({ ...location, status: 'loading' }, onSuccess, onError),
    );

    unmount();

    await act(async () => {
      resolveRequest(updatedWeather);
      await Promise.resolve();
    });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it('ignores errors after cancellation', async () => {
    let rejectRequest!: (reason: unknown) => void;

    fetchWeatherMock.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectRequest = reject;
        }),
    );

    const { unmount } = renderHook(() =>
      useLocationRefetch({ ...location, status: 'loading' }, onSuccess, onError),
    );

    unmount();

    await act(async () => {
      rejectRequest(new DOMException('Request aborted', 'AbortError'));
      await Promise.resolve();
    });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it('does not restart fetching when dependencies remain unchanged', () => {
    fetchWeatherMock.mockImplementation(() => new Promise(() => {}));

    const loadingLocation: SavedLocation = {
      ...location,
      status: 'loading',
    };

    const { rerender } = renderHook(
      ({ savedLocation }) => useLocationRefetch(savedLocation, onSuccess, onError),
      {
        initialProps: {
          savedLocation: loadingLocation,
        },
      },
    );

    rerender({
      savedLocation: {
        ...loadingLocation,
      },
    });

    expect(fetchWeatherMock).toHaveBeenCalledTimes(1);

    const signal = fetchWeatherMock.mock.calls[0]?.[2];

    expect(signal?.aborted).toBe(false);
  });

  it('restarts the request when a callback reference changes', () => {
    fetchWeatherMock.mockImplementation(() => new Promise(() => {}));

    const loadingLocation: SavedLocation = {
      ...location,
      status: 'loading',
    };

    const { rerender } = renderHook(
      ({ successCallback }) => useLocationRefetch(loadingLocation, successCallback, onError),
      {
        initialProps: {
          successCallback: onSuccess,
        },
      },
    );

    const firstSignal = fetchWeatherMock.mock.calls[0]?.[2];

    const newCallback = vi.fn<(id: string, weather: Weather) => void>();

    rerender({
      successCallback: newCallback,
    });

    expect(firstSignal?.aborted).toBe(true);
    expect(fetchWeatherMock).toHaveBeenCalledTimes(2);
  });
});
