import type { SavedLocation, WeatherResult } from '../../shared/types/city.types';
import { WeatherCardContent } from '../WeatherCardContent/WeatherCardContent';
import './WeatherCard.css';

interface Props {
  result: WeatherResult;
  onSave: (location: SavedLocation) => void;
  isAlreadySaved: boolean;
}

export function WeatherCard({ result, onSave, isAlreadySaved }: Props) {
  const { name, weather, units, latitude, longitude } = result;

  const handleSave = () => {
    const locationToSave: SavedLocation = {
      ...result,
      id: `${latitude}-${longitude}-${units}`,
      status: 'success',
    };

    onSave(locationToSave);
  };

  return (
    <article className="weather-card-container">
      <WeatherCardContent name={name} weather={weather} units={units} label="Current weather" />
      <button
        type="button"
        className="weather-card-button weather-save-button"
        disabled={isAlreadySaved}
        onClick={handleSave}
      >
        {isAlreadySaved ? (
          'Already saved'
        ) : (
          <>
            <span aria-hidden="true">+</span>
            Save location
          </>
        )}
      </button>
    </article>
  );
}
