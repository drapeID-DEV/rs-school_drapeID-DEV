import type { SavedLocation } from './city.types';

export type SavedLocationAction =
  | {
      type: 'ADD_LOCATION';
      payload: SavedLocation;
    }
  | {
      type: 'REMOVE_LOCATION';
      payload: { id: string };
    }
  | {
      type: 'FETCH_START';
      payload: { id: string };
    }
  | {
      type: 'FETCH_SUCCESS';
      payload: {
        id: string;
        weather: NonNullable<SavedLocation['weather']>;
      };
    }
  | {
      type: 'FETCH_ERROR';
      payload: {
        id: string;
        error: string;
      };
    };
