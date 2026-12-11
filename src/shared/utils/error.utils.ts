import { ApiError } from '../errors/api.error';

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'HTTP_ERROR':
        return 'Unable to retrieve data. Please try again.';

      case 'INVALID_RESPONSE':
        return 'The weather service returned unexpected data. Please try again.';
    }
  }

  if (error instanceof TypeError) {
    return 'Unable to connect. Please check your internet connection.';
  }

  return 'Something went wrong. Please try again.';
};
