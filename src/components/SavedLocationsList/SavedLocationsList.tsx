import type { SavedLocation, Weather } from '../../shared/types/city.types';
import { SavedLocationCard } from '../SavedLocationCard';
import './SavedLocationsList.css';

interface Props {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSuccess: (id: string, weather: Weather) => void;
  onRefetchError: (id: string, error: string) => void;
}

export function SavedLocationsList({
  locations,
  onRemove,
  onRefetch,
  onRefetchSuccess,
  onRefetchError,
}: Props) {
  return (
    <div className="saved-locations-list">
      <header className="saved-locations-header">
        <h2 className="saved-locations-title">Saved locations</h2>
        <span className="saved-locations-count">{locations.length} locations</span>
      </header>
      {locations.length === 0 ? (
        <div className="saved-locations-empty">
          <h3>No saved locations yet</h3>
          <p>Search for a city and save it to your collection.</p>
        </div>
      ) : (
        <ul className="saved-locations-grid">
          {locations.map((location) => (
            <li key={location.id}>
              <SavedLocationCard
                location={location}
                onRemove={onRemove}
                onRefetch={onRefetch}
                onRefetchSuccess={onRefetchSuccess}
                onRefetchError={onRefetchError}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
