import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Weather } from '../../shared/types/city.types';
import { WeatherCardContent } from './WeatherCardContent';

const weather: Weather = {
  tempC: 20,
  code: 0,
  fetchedAt: 1000,
};

describe('WeatherCardContent', () => {
  it('renders the city name and card label', () => {
    render(
      <WeatherCardContent name="Berlin" label="Search result" units="metric" weather={weather} />,
    );

    expect(screen.getByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText('Search result')).toBeInTheDocument();
  });

  it('displays temperature in Celsius', () => {
    render(
      <WeatherCardContent name="Berlin" label="Search result" units="metric" weather={weather} />,
    );

    expect(screen.getByText('20.0')).toBeInTheDocument();
    expect(screen.getByText('°C')).toBeInTheDocument();
  });

  it('displays temperature in Fahrenheit', () => {
    render(
      <WeatherCardContent name="Berlin" label="Search result" units="imperial" weather={weather} />,
    );

    expect(screen.getByText('68.0')).toBeInTheDocument();
    expect(screen.getByText('°F')).toBeInTheDocument();
  });

  it('formats temperature to one decimal place', () => {
    render(
      <WeatherCardContent
        name="Berlin"
        label="Search result"
        units="metric"
        weather={{ ...weather, tempC: 20.456 }}
      />,
    );

    expect(screen.getByText('20.5')).toBeInTheDocument();
  });

  it('displays the weather description', () => {
    render(
      <WeatherCardContent name="Berlin" label="Search result" units="metric" weather={weather} />,
    );

    expect(screen.getByText(/clear sky/i)).toBeInTheDocument();
  });

  it('displays a placeholder when weather is unavailable', () => {
    render(<WeatherCardContent name="Berlin" label="Saved location" units="metric" />);

    expect(screen.getByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('displays zero temperature correctly', () => {
    render(
      <WeatherCardContent
        name="Berlin"
        label="Saved location"
        units="metric"
        weather={{ ...weather, tempC: 0 }}
      />,
    );

    expect(screen.getByText('0.0')).toBeInTheDocument();
  });

  it('displays negative temperatures correctly', () => {
    render(
      <WeatherCardContent
        name="Berlin"
        label="Saved location"
        units="metric"
        weather={{ ...weather, tempC: -5 }}
      />,
    );

    expect(screen.getByText('-5.0')).toBeInTheDocument();
  });
});
