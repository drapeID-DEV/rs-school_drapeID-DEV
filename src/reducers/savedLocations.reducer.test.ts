import type { SavedLocation } from '../shared/types/city.types';
import { describe, it, expect } from 'vitest';
import { savedLocationsReducer } from './savedLocations.reducer';

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: 'berlin-metric',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  status: 'idle',
  ...overrides,
});

describe('savedLocationsReducer', () => {
  describe('ADD_LOCATION', () => {
    it('should add a new location', () => {
      // Arrange
      const state: SavedLocation[] = [];
      const location = makeLocation();

      // Act
      const result = savedLocationsReducer(state, {
        type: 'ADD_LOCATION',
        payload: location,
      });

      // Assert
      expect(result).toEqual([location]);
    });
    it('should prevent adding a duplicate', () => {
      // Arrange
      const location = makeLocation();
      const state = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'ADD_LOCATION',
        payload: location,
      });

      // Assert
      expect(result).toEqual([location]);
      expect(result).toBe(state);
    });
  });
  describe('REMOVE_LOCATION', () => {
    it('should remove a location with the matching ID', () => {
      // Arrange
      const location = makeLocation();
      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'REMOVE_LOCATION',
        payload: { id: location.id },
      });

      // Assert
      expect(result).toEqual([]);
    });
    it('should preserve other locations', () => {
      // Arrange
      const firstLocation = makeLocation();
      const secondLocation = makeLocation({
        id: 'london-metric',
      });
      const state: SavedLocation[] = [firstLocation, secondLocation];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'REMOVE_LOCATION',
        payload: { id: firstLocation.id },
      });

      // Assert
      expect(result).toEqual([secondLocation]);
    });
    it('should handle a nonexistent ID', () => {
      // Arrange
      const location = makeLocation();
      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'REMOVE_LOCATION',
        payload: { id: 'nonexisting-id' },
      });

      // Assert
      expect(result).toEqual([location]);
    });
  });
  describe('FETCH_START', () => {
    it('should change the matching item`s status to loading', () => {
      // Arrange
      const location = makeLocation();
      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_START',
        payload: { id: location.id },
      });

      // Assert
      expect(result[0].status).toEqual('loading');
    });
    it('should clear the previous error', () => {
      // Arrange
      const location = makeLocation({
        status: 'error',
        error: 'Network error',
      });
      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_START',
        payload: { id: location.id },
      });

      // Assert
      expect(result[0].error).toBeUndefined();
    });
    it('should preserve cached weather', () => {
      // Arrange
      const cachedWeather = {
        tempC: 15,
        code: 0,
        fetchedAt: 1000,
      };

      const location = makeLocation({
        status: 'success',
        weather: cachedWeather,
      });

      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_START',
        payload: { id: location.id },
      });

      // Assert
      expect(result[0].weather).toEqual(cachedWeather);
    });
  });
  describe('FETCH_SUCCESS', () => {
    it('should update weather, set success status and clear the previous error', () => {
      // Arrange
      const cachedWeather = {
        tempC: 15,
        code: 0,
        fetchedAt: 1000,
      };

      const newWeather = {
        tempC: 20,
        code: 1,
        fetchedAt: 2000,
      };

      const location = makeLocation({
        status: 'loading',
        error: 'error message',
        weather: cachedWeather,
      });

      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_SUCCESS',
        payload: {
          id: location.id,
          weather: newWeather,
        },
      });

      // Assert
      expect(result[0].weather).toEqual(newWeather);
      expect(result[0].status).toBe('success');
      expect(result[0].error).toBeUndefined();
    });
  });
  describe('FETCH_ERROR', () => {
    it('should change status to error', () => {
      // Arrange
      const location = makeLocation();
      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_ERROR',
        payload: { id: location.id, error: 'error message' },
      });

      // Assert
      expect(result[0].status).toEqual('error');
    });
    it('should store the error message', () => {
      // Arrange
      const location = makeLocation();
      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_ERROR',
        payload: { id: location.id, error: 'error message' },
      });

      // Assert
      expect(result[0].error).toEqual('error message');
    });
    it('should preserve previously fetched weather', () => {
      // Arrange
      const cachedWeather = {
        tempC: 15,
        code: 0,
        fetchedAt: 1000,
      };

      const location = makeLocation({
        status: 'success',
        weather: cachedWeather,
      });

      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_ERROR',
        payload: { id: location.id, error: 'error message' },
      });

      // Assert
      expect(result[0].weather).toEqual(cachedWeather);
    });
  });
  describe('General behavior', () => {
    it('should not mutate the original state', () => {
      // Arrange
      const location = makeLocation({
        status: 'success',
      });

      const state: SavedLocation[] = [location];
      const originalState = structuredClone(state);

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_START',
        payload: { id: location.id },
      });

      // Assert
      expect(state).toStrictEqual(originalState);
      expect(result).not.toBe(state);
      expect(result[0]).not.toBe(state[0]);
      expect(result[0].status).toBe('loading');
    });
    it('should preserve unrelated locations', () => {
      // Arrange
      const berlin = makeLocation({
        status: 'success',
      });

      const paris = makeLocation({
        id: 'paris-metric',
        name: 'Paris',
        status: 'success',
      });

      const state: SavedLocation[] = [berlin, paris];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_START',
        payload: { id: berlin.id },
      });

      // Assert
      expect(result[0].status).toBe('loading');
      expect(result[1]).toBe(paris);
      expect(result[1].status).toBe('success');
    });
    it('should ignore fetch actions with an unknown id', () => {
      // Arrange
      const location = makeLocation({
        status: 'success',
      });

      const state: SavedLocation[] = [location];

      // Act
      const result = savedLocationsReducer(state, {
        type: 'FETCH_START',
        payload: { id: 'unknown-id' },
      });

      // Assert
      expect(result).toEqual(state);
    });
  });
});
