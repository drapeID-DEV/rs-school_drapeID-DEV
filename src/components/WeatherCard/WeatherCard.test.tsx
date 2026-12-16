import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { WeatherResult } from '../../shared/types/city.types';
import { WeatherCard } from './WeatherCard';

const result: WeatherResult = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  weather: {
    tempC: 20,
    code: 0,
    fetchedAt: 1000,
  },
};

const onSave = vi.fn();

describe('WeatherCard', () => {
  beforeEach(() => {
    onSave.mockReset();
  });

  it('renders the city name and weather information', () => {
    render(<WeatherCard result={result} onSave={onSave} isAlreadySaved={false} />);

    expect(screen.getByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText('20.0')).toBeInTheDocument();
    expect(screen.getByText('°C')).toBeInTheDocument();
  });

  it('enables the Save button for an unsaved location', () => {
    render(<WeatherCard result={result} onSave={onSave} isAlreadySaved={false} />);

    expect(screen.getByRole('button', { name: 'Save location' })).toBeEnabled();
  });

  it('saves the location with the correct data', async () => {
    const user = userEvent.setup();

    render(<WeatherCard result={result} onSave={onSave} isAlreadySaved={false} />);

    await user.click(screen.getByRole('button', { name: 'Save location' }));

    expect(onSave).toHaveBeenCalledExactlyOnceWith({
      id: '52.52-13.41-metric',
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      units: 'metric',
      weather: result.weather,
      status: 'success',
    });
  });

  it('disables the Save button for an already saved location', () => {
    render(<WeatherCard result={result} onSave={onSave} isAlreadySaved={true} />);

    expect(screen.getByRole('button', { name: 'Already saved' })).toBeDisabled();
  });

  it('does not save an already saved location', async () => {
    const user = userEvent.setup();

    render(<WeatherCard result={result} onSave={onSave} isAlreadySaved={true} />);

    await user.click(screen.getByRole('button', { name: 'Already saved' }));

    expect(onSave).not.toHaveBeenCalled();
  });

  it('preserves imperial units when saving a location', async () => {
    const user = userEvent.setup();

    render(
      <WeatherCard
        result={{ ...result, units: 'imperial' }}
        onSave={onSave}
        isAlreadySaved={false}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Save location' }));

    expect(onSave).toHaveBeenCalledExactlyOnceWith({
      id: '52.52-13.41-imperial',
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      units: 'imperial',
      weather: result.weather,
      status: 'success',
    });
  });

  it('updates the button when the location becomes saved', () => {
    const { rerender } = render(
      <WeatherCard result={result} onSave={onSave} isAlreadySaved={false} />,
    );

    expect(screen.getByRole('button', { name: 'Save location' })).toBeEnabled();

    rerender(<WeatherCard result={result} onSave={onSave} isAlreadySaved={true} />);

    expect(screen.getByRole('button', { name: 'Already saved' })).toBeDisabled();
  });
});
