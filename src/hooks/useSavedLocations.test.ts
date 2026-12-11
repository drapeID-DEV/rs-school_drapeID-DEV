import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useSavedLocations } from './useSavedLocations';
import type { SavedLocation, Weather } from '../shared/types/city.types';

const STORAGE_KEY = 'saved-locations';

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

describe('useSavedLocations', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('initialization', () => {
    it('initializes with an empty collection', () => {
      const { result } = renderHook(() => useSavedLocations());

      expect(result.current.savedLocations).toEqual([]);
    });

    it('restores saved locations from localStorage', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([location]));

      const { result } = renderHook(() => useSavedLocations());

      expect(result.current.savedLocations).toEqual([location]);
    });

    it('initializes with an empty collection for invalid JSON', () => {
      localStorage.setItem(STORAGE_KEY, 'invalid json');

      const { result } = renderHook(() => useSavedLocations());

      expect(result.current.savedLocations).toEqual([]);
    });

    it('rejects stored data with an invalid structure', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([{ name: 'Berlin' }]));

      const { result } = renderHook(() => useSavedLocations());

      expect(result.current.savedLocations).toEqual([]);
    });

    it('restores interrupted requests as success when cached weather exists', () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([
          {
            ...location,
            status: 'loading',
          },
        ]),
      );

      const { result } = renderHook(() => useSavedLocations());

      expect(result.current.savedLocations[0]?.status).toBe('success');
    });

    it('restores interrupted requests as idle without cached weather', () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([
          {
            ...location,
            status: 'loading',
            weather: undefined,
          },
        ]),
      );

      const { result } = renderHook(() => useSavedLocations());

      expect(result.current.savedLocations[0]?.status).toBe('idle');
    });

    it('clears previously stored error messages', () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([
          {
            ...location,
            status: 'error',
            error: 'Network failure',
          },
        ]),
      );

      const { result } = renderHook(() => useSavedLocations());

      expect(result.current.savedLocations[0]?.error).toBeUndefined();
      expect(result.current.savedLocations[0]?.status).toBe('success');
    });
  });

  describe('collection management', () => {
    it('adds a location', () => {
      const { result } = renderHook(() => useSavedLocations());

      act(() => {
        result.current.handleSave(location);
      });

      expect(result.current.savedLocations).toEqual([location]);
    });

    it('prevents duplicate locations', () => {
      const { result } = renderHook(() => useSavedLocations());

      act(() => {
        result.current.handleSave(location);
        result.current.handleSave(location);
      });

      expect(result.current.savedLocations).toHaveLength(1);
    });

    it('removes a saved location', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([location]));

      const { result } = renderHook(() => useSavedLocations());

      act(() => {
        result.current.handleRemove(location.id);
      });

      expect(result.current.savedLocations).toEqual([]);
    });
  });

  describe('refetch lifecycle', () => {
    beforeEach(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([location]));
    });

    it('sets the location status to loading', () => {
      const { result } = renderHook(() => useSavedLocations());

      act(() => {
        result.current.handleRefetchStart(location.id);
      });

      expect(result.current.savedLocations[0]?.status).toBe('loading');
    });

    it('updates weather after a successful refetch', () => {
      const { result } = renderHook(() => useSavedLocations());

      act(() => {
        result.current.handleRefetchStart(location.id);
      });

      act(() => {
        result.current.handleRefetchSuccess(location.id, updatedWeather);
      });

      expect(result.current.savedLocations[0]).toMatchObject({
        status: 'success',
        weather: updatedWeather,
      });
    });

    it('handles refetch errors and preserves cached weather', () => {
      const { result } = renderHook(() => useSavedLocations());

      act(() => {
        result.current.handleRefetchStart(location.id);
      });

      act(() => {
        result.current.handleRefetchError(location.id, 'Network failure');
      });

      expect(result.current.savedLocations[0]).toMatchObject({
        status: 'error',
        error: 'Network failure',
        weather: location.weather,
      });
    });
  });

  describe('persistence', () => {
    it('persists newly added locations', () => {
      const { result } = renderHook(() => useSavedLocations());

      act(() => {
        result.current.handleSave(location);
      });

      expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify([location]));
    });

    it('persists the collection after removing a location', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([location]));

      const { result } = renderHook(() => useSavedLocations());

      act(() => {
        result.current.handleRemove(location.id);
      });

      expect(localStorage.getItem(STORAGE_KEY)).toBe('[]');
    });

    it('restores locations after remounting the hook', () => {
      const first = renderHook(() => useSavedLocations());

      act(() => {
        first.result.current.handleSave(location);
      });

      first.unmount();

      const second = renderHook(() => useSavedLocations());

      expect(second.result.current.savedLocations).toEqual([location]);
    });
  });

  describe('callback stability', () => {
    it('preserves refetch callback references after rerendering', () => {
      const { result, rerender } = renderHook(() => useSavedLocations());

      const previousSuccess = result.current.handleRefetchSuccess;
      const previousError = result.current.handleRefetchError;

      rerender();

      expect(result.current.handleRefetchSuccess).toBe(previousSuccess);

      expect(result.current.handleRefetchError).toBe(previousError);
    });
  });
});
