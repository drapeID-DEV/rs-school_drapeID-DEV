import { useCallback, useReducer } from 'react';
import { savedLocationsReducer } from '../reducers/savedLocations.reducer';
import type { SavedLocation, Weather } from '../shared/types/city.types';
import { useLocalStorage } from './useLocalStorage';
import { readLocalStorage } from '../shared/utils/storage.utils';
import { isSavedLocations } from '../shared/guards/storage.guards';

const STORAGE_KEY = 'saved-locations';

function initializeSavedLocations(key: string): SavedLocation[] {
  const locations = readLocalStorage<SavedLocation[]>(key, [], isSavedLocations);

  return locations.map((location) => ({
    ...location,
    status: location.weather ? 'success' : 'idle',
    error: undefined,
  }));
}

export function useSavedLocations() {
  const [savedLocations, dispatch] = useReducer(
    savedLocationsReducer,
    STORAGE_KEY,
    initializeSavedLocations,
  );

  useLocalStorage(STORAGE_KEY, savedLocations);

  const handleSave = (location: SavedLocation) =>
    dispatch({ type: 'ADD_LOCATION', payload: location });

  const handleRemove = (id: string) => dispatch({ type: 'REMOVE_LOCATION', payload: { id } });

  const handleRefetchStart = (id: string) => dispatch({ type: 'FETCH_START', payload: { id } });

  const handleRefetchSuccess = useCallback(
    (id: string, weather: Weather) => dispatch({ type: 'FETCH_SUCCESS', payload: { id, weather } }),
    [dispatch],
  );

  const handleRefetchError = useCallback(
    (id: string, error: string) => dispatch({ type: 'FETCH_ERROR', payload: { id, error } }),
    [dispatch],
  );

  return {
    savedLocations,
    handleSave,
    handleRemove,
    handleRefetchStart,
    handleRefetchSuccess,
    handleRefetchError,
  };
}
