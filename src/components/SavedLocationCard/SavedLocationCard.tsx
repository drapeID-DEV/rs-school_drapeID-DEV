import { useLocationRefetch } from '../../hooks/useLocationRefetch';
import type { SavedLocation, Weather } from '../../shared/types/city.types';
import { WeatherCardContent } from '../WeatherCardContent/WeatherCardContent';
import './SavedLocationCard.css';

interface Props {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSuccess: (id: string, weather: Weather) => void;
  onRefetchError: (id: string, error: string) => void;
}

export function SavedLocationCard({
  location,
  onRemove,
  onRefetch,
  onRefetchSuccess,
  onRefetchError,
}: Props) {
  const { id, name, weather, units, status, error } = location;
  const isLoading = status === 'loading';

  useLocationRefetch(location, onRefetchSuccess, onRefetchError);

  return (
    <article className="weather-card-container saved-location-card" aria-busy={isLoading}>
      <WeatherCardContent name={name} weather={weather} units={units} label="Saved location" />
      {status === 'error' && (
        <p className="saved-location-error" role="alert">
          {error}
        </p>
      )}
      <div className="saved-location-actions">
        <button
          type="button"
          className="weather-card-button weather-refresh-button"
          disabled={isLoading}
          onClick={() => onRefetch(id)}
        >
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
        <button
          type="button"
          className="weather-card-button weather-remove-button"
          onClick={() => onRemove(id)}
        >
          Remove
        </button>
      </div>
    </article>
  );
}
