import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCityCoordinates, fetchWeather } from './weather.service';
import { ApiError } from '../shared/errors/api.error';

const fetchMock = vi.fn<typeof fetch>();

const validLocation = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  country: 'Germany',
};

const validForecast = {
  current: {
    temperature_2m: 20,
    weather_code: 0,
  },
};

function createJsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('fetchCityCoordinates', () => {
  it('returns the first matching location', async () => {
    fetchMock.mockResolvedValueOnce(
      createJsonResponse({
        results: [validLocation],
      }),
    );

    const signal = new AbortController().signal;

    const result = await fetchCityCoordinates('Berlin', signal);

    expect(result).toEqual(validLocation);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('sends the correct query parameters and abort signal', async () => {
    fetchMock.mockResolvedValueOnce(
      createJsonResponse({
        results: [validLocation],
      }),
    );

    const signal = new AbortController().signal;

    await fetchCityCoordinates('Berlin', signal);

    const expectedParams = new URLSearchParams({
      name: 'Berlin',
      count: '1',
      language: 'en',
      format: 'json',
    });

    expect(fetchMock).toHaveBeenCalledWith(
      `https://geocoding-api.open-meteo.com/v1/search?${expectedParams}`,
      { signal },
    );
  });

  it.each([{}, { results: [] }])('returns null when no city is found: %j', async (data) => {
    fetchMock.mockResolvedValueOnce(createJsonResponse(data));

    const result = await fetchCityCoordinates('Unknown city', new AbortController().signal);

    expect(result).toBeNull();
  });

  it('throws an ApiError when the HTTP request fails', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({}, 503));

    await expect(
      fetchCityCoordinates('Berlin', new AbortController().signal),
    ).rejects.toMatchObject({
      code: 'HTTP_ERROR',
      message: 'Failed to fetch city coordinates',
    });
  });

  it('rejects an invalid geocoding response', async () => {
    fetchMock.mockResolvedValueOnce(
      createJsonResponse({
        results: [{ name: 'Berlin' }],
      }),
    );

    await expect(
      fetchCityCoordinates('Berlin', new AbortController().signal),
    ).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
      message: 'Invalid geocoding response',
    });
  });

  it('rejects malformed JSON', async () => {
    fetchMock.mockResolvedValueOnce(new Response('invalid json', { status: 200 }));

    await expect(
      fetchCityCoordinates('Berlin', new AbortController().signal),
    ).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
      message: 'Unable to parse API response',
    });
  });

  it('propagates network errors', async () => {
    const networkError = new TypeError('Failed to fetch');

    fetchMock.mockRejectedValueOnce(networkError);

    await expect(fetchCityCoordinates('Berlin', new AbortController().signal)).rejects.toBe(
      networkError,
    );
  });

  it('propagates aborted requests', async () => {
    const abortError = new DOMException('Request aborted', 'AbortError');

    fetchMock.mockRejectedValueOnce(abortError);

    await expect(fetchCityCoordinates('Berlin', new AbortController().signal)).rejects.toBe(
      abortError,
    );
  });
});

describe('fetchWeather', () => {
  it('returns transformed weather data', async () => {
    const timestamp = 1760000000000;

    vi.spyOn(Date, 'now').mockReturnValue(timestamp);

    fetchMock.mockResolvedValueOnce(createJsonResponse(validForecast));

    const result = await fetchWeather(52.52, 13.41, new AbortController().signal);

    expect(result).toEqual({
      tempC: 20,
      code: 0,
      fetchedAt: timestamp,
    });
  });

  it('sends the correct coordinates, units and abort signal', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse(validForecast));

    const signal = new AbortController().signal;

    await fetchWeather(52.52, 13.41, signal);

    const expectedParams = new URLSearchParams({
      latitude: '52.52',
      longitude: '13.41',
      current: 'temperature_2m,weather_code',
      temperature_unit: 'celsius',
    });

    expect(fetchMock).toHaveBeenCalledWith(
      `https://api.open-meteo.com/v1/forecast?${expectedParams}`,
      { signal },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws an ApiError when the HTTP request fails', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({}, 500));

    await expect(fetchWeather(52.52, 13.41, new AbortController().signal)).rejects.toBeInstanceOf(
      ApiError,
    );
  });

  it('provides the correct HTTP error code and message', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({}, 500));

    await expect(fetchWeather(52.52, 13.41, new AbortController().signal)).rejects.toMatchObject({
      code: 'HTTP_ERROR',
      message: 'Failed to fetch weather data',
    });
  });

  it('rejects an invalid forecast response', async () => {
    fetchMock.mockResolvedValueOnce(
      createJsonResponse({
        current: {
          temperature_2m: 20,
        },
      }),
    );

    await expect(fetchWeather(52.52, 13.41, new AbortController().signal)).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
      message: 'Invalid forecast response',
    });
  });

  it('rejects malformed JSON', async () => {
    fetchMock.mockResolvedValueOnce(new Response('invalid json', { status: 200 }));

    await expect(fetchWeather(52.52, 13.41, new AbortController().signal)).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
      message: 'Unable to parse API response',
    });
  });

  it('propagates network errors', async () => {
    const networkError = new TypeError('Failed to fetch');

    fetchMock.mockRejectedValueOnce(networkError);

    await expect(fetchWeather(52.52, 13.41, new AbortController().signal)).rejects.toBe(
      networkError,
    );
  });

  it('propagates aborted requests', async () => {
    const abortError = new DOMException('Request aborted', 'AbortError');

    fetchMock.mockRejectedValueOnce(abortError);

    await expect(fetchWeather(52.52, 13.41, new AbortController().signal)).rejects.toBe(abortError);
  });

  it('propagates non-syntax errors during response parsing', async () => {
    const abortError = new DOMException('Request aborted', 'AbortError');

    const response = createJsonResponse(validForecast);

    vi.spyOn(response, 'json').mockRejectedValueOnce(abortError);

    fetchMock.mockResolvedValueOnce(response);

    await expect(fetchWeather(52.52, 13.41, new AbortController().signal)).rejects.toBe(abortError);
  });
});
