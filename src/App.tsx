import './App.css';
import { useCitySearch } from './hooks/useCitySearch';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { SavedLocationsList } from './components/SavedLocationsList';
import { useSavedLocations } from './hooks/useSavedLocations';
import { ErrorTrigger } from './components/ErrorTrigger';

export function App() {
  const { result, status, error, search } = useCitySearch();
  const {
    savedLocations,
    handleSave,
    handleRemove,
    handleRefetchStart,
    handleRefetchSuccess,
    handleRefetchError,
  } = useSavedLocations();

  const isAlreadySaved = savedLocations.some(
    (location) =>
      location.latitude === result?.latitude &&
      location.longitude === result?.longitude &&
      location.units === result?.units,
  );

  return (
    <main className="weather-dashboard">
      <h1 className="dashboard-title">Weather Dashboard</h1>
      <ErrorTrigger />
      <section className="weather-search-section">
        <SearchBar handleSearch={search} />
        {status === 'loading' && <output className="dashboard-loading">Loading...</output>}
        {status === 'error' && (
          <p className="dashboard-error" role="alert">
            {error}
          </p>
        )}
        {status === 'success' && result && (
          <WeatherCard result={result} onSave={handleSave} isAlreadySaved={isAlreadySaved} />
        )}
      </section>
      <section className="saved-locations-section">
        <SavedLocationsList
          locations={savedLocations}
          onRemove={handleRemove}
          onRefetch={handleRefetchStart}
          onRefetchSuccess={handleRefetchSuccess}
          onRefetchError={handleRefetchError}
        />
      </section>
    </main>
  );
}
