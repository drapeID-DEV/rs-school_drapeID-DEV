import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorTrigger } from '../ErrorTrigger/ErrorTrigger';

function renderBoundary() {
  return render(
    <ErrorBoundary>
      <h1>Weather Dashboard</h1>
      <ErrorTrigger />
    </ErrorBoundary>,
  );
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders children when no error occurs', () => {
    renderBoundary();

    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
  });

  it('does not display the fallback when no error occurs', () => {
    renderBoundary();

    expect(screen.queryByRole('heading', { name: 'Something went wrong' })).not.toBeInTheDocument();
  });

  it('displays the error trigger button', () => {
    renderBoundary();

    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeEnabled();
  });

  it('displays the fallback when a rendering error occurs', async () => {
    const user = userEvent.setup();

    renderBoundary();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: 'Weather Dashboard' })).not.toBeInTheDocument();
  });

  it('displays a recovery button after an error', async () => {
    const user = userEvent.setup();

    renderBoundary();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
  });

  it('logs the error when a rendering error occurs', async () => {
    const user = userEvent.setup();

    renderBoundary();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(console.error).toHaveBeenCalled();
  });

  it('restores the application when the user clicks Try again', async () => {
    const user = userEvent.setup();

    renderBoundary();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: 'Something went wrong' })).not.toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeEnabled();
  });

  it('can catch another error after recovering', async () => {
    const user = userEvent.setup();

    renderBoundary();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
  });
});
