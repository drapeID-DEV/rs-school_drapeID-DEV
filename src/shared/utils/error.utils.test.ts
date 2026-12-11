import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './error.utils';
import { ApiError } from '../errors/api.error';

describe('getErrorMessage', () => {
  it('returns a message for an HTTP error', () => {
    const error = new ApiError('Request failed', 'HTTP_ERROR');

    expect(getErrorMessage(error)).toBe('Unable to retrieve data. Please try again.');
  });

  it('returns a message for an invalid API response', () => {
    const error = new ApiError('Invalid response', 'INVALID_RESPONSE');

    expect(getErrorMessage(error)).toBe(
      'The weather service returned unexpected data. Please try again.',
    );
  });

  it('returns a message for a network error', () => {
    const error = new TypeError('Failed to fetch');

    expect(getErrorMessage(error)).toBe(
      'Unable to connect. Please check your internet connection.',
    );
  });

  it('returns a fallback for an unexpected error', () => {
    const error = new Error('Unexpected error');

    expect(getErrorMessage(error)).toBe('Something went wrong. Please try again.');
  });

  it.each([null, undefined, 'Unknown error', 123, {}])('handles non-Error values: %s', (error) => {
    expect(getErrorMessage(error)).toBe('Something went wrong. Please try again.');
  });
});
