import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SavedLocationCard } from './SavedLocationCard';
import { fetchWeather } from '../../services/weather.service';
import type { SavedLocation, Weather } from '../../shared/types/city.types';

vi.mock('../../services/weather.service', () => ({
  fetchWeather: vi.fn(),
}));

const fetchWeatherMock = vi.mocked(fetchWeather);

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

const onRemove = vi.fn();
const onRefetch = vi.fn();
const onRefetchSuccess = vi.fn();
const onRefetchError = vi.fn();

function renderCard(overrides: Partial<SavedLocation> = {}) {
  return render(
    <SavedLocationCard
      location={{ ...location, ...overrides }}
      onRemove={onRemove}
      onRefetch={onRefetch}
      onRefetchSuccess={onRefetchSuccess}
      onRefetchError={onRefetchError}
    />,
  );
}

describe('SavedLocationCard', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    fetchWeatherMock.mockImplementation(() => new Promise(() => {}));
  });

  it('renders the saved city and cached weather', () => {
    renderCard();

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();

    expect(screen.getByText('20.0')).toBeInTheDocument();
    expect(screen.getByText('°C')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();
  });

  it('enables Refresh when the location is not loading', () => {
    renderCard();

    expect(screen.getByRole('button', { name: 'Refresh' })).toBeEnabled();
  });

  it('requests a refresh when the user clicks Refresh', async () => {
    const user = userEvent.setup();

    renderCard();

    await user.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(onRefetch).toHaveBeenCalledExactlyOnceWith(location.id);
  });

  it('removes the location when the user clicks Remove', async () => {
    const user = userEvent.setup();

    renderCard();

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onRemove).toHaveBeenCalledExactlyOnceWith(location.id);
  });

  it('disables Refresh while loading', () => {
    renderCard({ status: 'loading' });

    expect(screen.getByRole('button', { name: 'Refreshing...' })).toBeDisabled();
  });

  it('indicates that the card is busy while loading', () => {
    renderCard({ status: 'loading' });

    expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true');
  });

  it('preserves cached weather while refreshing', () => {
    renderCard({ status: 'loading' });

    expect(screen.getByText('20.0')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();
  });

  it('does not request another refresh while loading', async () => {
    const user = userEvent.setup();

    renderCard({ status: 'loading' });

    await user.click(screen.getByRole('button', { name: 'Refreshing...' }));

    expect(onRefetch).not.toHaveBeenCalled();
  });

  it('allows removing a location while loading', async () => {
    const user = userEvent.setup();

    renderCard({ status: 'loading' });

    const removeButton = screen.getByRole('button', {
      name: 'Remove',
    });

    expect(removeButton).toBeEnabled();

    await user.click(removeButton);

    expect(onRemove).toHaveBeenCalledExactlyOnceWith(location.id);
  });

  it('displays an error message when refreshing fails', () => {
    renderCard({
      status: 'error',
      error: 'Unable to retrieve weather data.',
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Unable to retrieve weather data.');
  });

  it('preserves cached weather after a failed refresh', () => {
    renderCard({
      status: 'error',
      error: 'Network error',
    });

    expect(screen.getByText('20.0')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();
  });

  it('allows retrying after a failed refresh', async () => {
    const user = userEvent.setup();

    renderCard({
      status: 'error',
      error: 'Network error',
    });

    const refreshButton = screen.getByRole('button', {
      name: 'Refresh',
    });

    expect(refreshButton).toBeEnabled();

    await user.click(refreshButton);

    expect(onRefetch).toHaveBeenCalledExactlyOnceWith(location.id);
  });

  it('does not fetch automatically when the status is success', () => {
    renderCard();

    expect(fetchWeatherMock).not.toHaveBeenCalled();
  });

  it('reports successfully refreshed weather', async () => {
    fetchWeatherMock.mockResolvedValueOnce(updatedWeather);

    renderCard({ status: 'loading' });

    await waitFor(() => {
      expect(onRefetchSuccess).toHaveBeenCalledExactlyOnceWith(location.id, updatedWeather);
    });

    expect(onRefetchError).not.toHaveBeenCalled();
  });

  it('reports a failed weather request', async () => {
    fetchWeatherMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    renderCard({ status: 'loading' });

    await waitFor(() => {
      expect(onRefetchError).toHaveBeenCalledExactlyOnceWith(
        location.id,
        'Unable to connect. Please check your internet connection.',
      );
    });

    expect(onRefetchSuccess).not.toHaveBeenCalled();
  });
});
