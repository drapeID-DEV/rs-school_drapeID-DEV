import type { Weather } from '../../shared/types/city.types';
import type { TUnit } from '../../shared/types/search.types';
import { convertTemperature } from '../../shared/utils/temperature.utils';
import { getWeatherDescription } from '../../shared/utils/weather.utils';
import './WeatherCardContent.css';

interface Props {
  name: string;
  weather?: Weather;
  units: TUnit;
  label: string;
}

export function WeatherCardContent({ name, weather, units, label }: Props) {
  const temperature = weather ? convertTemperature(weather.tempC, units) : null;

  return (
    <div className="weather-card-content">
      <header className="weather-card-header">
        <span className="weather-card-label">{label}</span>
        <h3 className="weather-city-name">{name}</h3>
      </header>
      {weather && <p className="weather-description">{getWeatherDescription(weather.code)}</p>}
      <div className="city-temperature">
        <span className="temperature-value">
          {temperature === null ? '—' : temperature.toFixed(1)}
        </span>
        <span className="temperature-unit">°{units === 'metric' ? 'C' : 'F'}</span>
      </div>
    </div>
  );
}
