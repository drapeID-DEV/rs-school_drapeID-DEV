import type { SavedLocation } from '../shared/types/city.types';
import type { SavedLocationAction } from '../shared/types/reducer.types';

type SavedLocationPatch = Partial<Pick<SavedLocation, 'status' | 'weather' | 'error'>>;

const updateItem = (
  state: SavedLocation[],
  id: string,
  patch: SavedLocationPatch,
): SavedLocation[] => {
  return state.map((item) => (item.id === id ? { ...item, ...patch } : item));
};

export const savedLocationsReducer = (
  state: SavedLocation[],
  action: SavedLocationAction,
): SavedLocation[] => {
  switch (action.type) {
    case 'ADD_LOCATION':
      // Check for duplicates and add the location.
      if (state.some((item) => item.id === action.payload.id)) return state;
      return [...state, action.payload];

    case 'REMOVE_LOCATION':
      // Remove the location by id.
      return state.filter((item) => item.id !== action.payload.id);

    case 'FETCH_START':
      // Set status to loading and clear the error.
      return updateItem(state, action.payload.id, {
        status: 'loading',
        error: undefined,
      });

    case 'FETCH_SUCCESS':
      // Update weather, set status to success and clear the error.
      return updateItem(state, action.payload.id, {
        weather: action.payload.weather,
        status: 'success',
        error: undefined,
      });

    case 'FETCH_ERROR':
      // Set status to error and store the error message.
      return updateItem(state, action.payload.id, {
        status: 'error',
        error: action.payload.error,
      });

    default:
      return state;
  }
};
