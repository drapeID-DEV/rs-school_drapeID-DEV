import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { fetchCityCoordinates, fetchWeather } from './services/weather.service';
import type { Weather } from './shared/types/city.types';

vi.mock('./services/weather.service', () => ({
  fetchCityCoordinates: vi.fn(),
  fetchWeather: vi.fn(),
}));

const fetchCityCoordinatesMock = vi.mocked(fetchCityCoordinates);
const fetchWeatherMock = vi.mocked(fetchWeather);

const location = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  country: 'Germany',
};

const weather: Weather = {
  tempC: 20,
  code: 0,
  fetchedAt: 1000,
};

const updatedWeather: Weather = {
  tempC: 25,
  code: 2,
  fetchedAt: 2000,
};

async function searchCity(user: ReturnType<typeof userEvent.setup>, city = 'Berlin') {
  const input = screen.getByRole('textbox', {
    name: 'Search field',
  });

  await user.clear(input);
  await user.type(input, city);

  await user.click(screen.getByRole('button', { name: 'Search' }));
}

async function saveLocation(user: ReturnType<typeof userEvent.setup>) {
  await searchCity(user);

  await user.click(
    await screen.findByRole('button', {
      name: 'Save location',
    }),
  );
}

function getSavedCard() {
  return screen.getByRole('listitem');
}

describe('App integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();

    fetchCityCoordinatesMock.mockResolvedValue(location);
    fetchWeatherMock.mockResolvedValue(weather);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('displays weather after a successful search', async () => {
    const user = userEvent.setup();

    render(<App />);

    await searchCity(user);

    expect(await screen.findByRole('heading', { name: 'Berlin' })).toBeInTheDocument();

    expect(screen.getByText('20.0')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Save location' })).toBeEnabled();
  });

  it('displays a loading indicator during a search', async () => {
    const user = userEvent.setup();

    fetchCityCoordinatesMock.mockImplementation(() => new Promise(() => {}));

    render(<App />);

    await searchCity(user);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('displays an error when the city cannot be found', async () => {
    const user = userEvent.setup();

    fetchCityCoordinatesMock.mockResolvedValueOnce(null);

    render(<App />);

    await searchCity(user, 'Unknown city');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'City not found. Please check the spelling.',
    );

    expect(screen.queryByRole('button', { name: 'Save location' })).not.toBeInTheDocument();
  });

  it('displays a network error when searching fails', async () => {
    const user = userEvent.setup();

    fetchCityCoordinatesMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    render(<App />);

    await searchCity(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to connect. Please check your internet connection.',
    );
  });

  it('saves a searched location', async () => {
    const user = userEvent.setup();

    render(<App />);

    await saveLocation(user);

    const savedCard = getSavedCard();

    expect(within(savedCard).getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();

    expect(within(savedCard).getByText('20.0')).toBeInTheDocument();
  });

  it('prevents saving the same location twice', async () => {
    const user = userEvent.setup();

    render(<App />);

    await saveLocation(user);

    const button = screen.getByRole('button', {
      name: 'Already saved',
    });

    expect(button).toBeDisabled();

    await user.click(button);

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('removes a saved location', async () => {
    const user = userEvent.setup();

    render(<App />);

    await saveLocation(user);

    await user.click(
      within(getSavedCard()).getByRole('button', {
        name: 'Remove',
      }),
    );

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Save location' })).toBeEnabled();
  });

  it('displays updated weather after refreshing a location', async () => {
    const user = userEvent.setup();

    render(<App />);

    await saveLocation(user);

    fetchWeatherMock.mockResolvedValueOnce(updatedWeather);

    await user.click(
      within(getSavedCard()).getByRole('button', {
        name: 'Refresh',
      }),
    );

    expect(await within(getSavedCard()).findByText('25.0')).toBeInTheDocument();

    expect(
      within(getSavedCard()).getByRole('button', {
        name: 'Refresh',
      }),
    ).toBeEnabled();
  });

  it('preserves cached weather when refreshing fails', async () => {
    const user = userEvent.setup();

    render(<App />);

    await saveLocation(user);

    fetchWeatherMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await user.click(
      within(getSavedCard()).getByRole('button', {
        name: 'Refresh',
      }),
    );

    expect(await within(getSavedCard()).findByRole('alert')).toHaveTextContent(
      'Unable to connect. Please check your internet connection.',
    );

    expect(within(getSavedCard()).getByText('20.0')).toBeInTheDocument();

    expect(
      within(getSavedCard()).getByRole('button', {
        name: 'Refresh',
      }),
    ).toBeEnabled();
  });

  it('restores saved locations after remounting the application', async () => {
    const user = userEvent.setup();

    const { unmount } = render(<App />);

    await saveLocation(user);

    unmount();

    render(<App />);

    const savedCard = getSavedCard();

    expect(within(savedCard).getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();

    expect(within(savedCard).getByText('20.0')).toBeInTheDocument();

    expect(fetchWeatherMock).toHaveBeenCalledTimes(1);
  });
});
