import axios from 'axios';

const DEFAULT = 'Something went wrong. Please try again.';

/**
 * Maps API/network failures to short, user-facing English text (no raw Axios status lines).
 */
export function getApiErrorMessage(
  error: unknown,
  fallback: string = DEFAULT,
): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Check your connection and try again.';
    }
    if (error.response == null) {
      return 'Cannot reach the server. Check that the API is running and your network connection.';
    }

    const status = error.response.status;
    switch (status) {
      case 400:
        return 'Invalid request. Please check your input.';
      case 401:
        return 'You need to sign in to continue.';
      case 403:
        return 'You are not allowed to do this.';
      case 404:
        return 'The requested resource was not found.';
      case 409:
        return 'This action conflicts with the current state. Please refresh and try again.';
      case 422:
        return 'The data you sent could not be processed.';
      case 429:
        return 'Too many requests. Please wait a moment and try again.';
      case 502:
      case 503:
      case 504:
        return 'The server is temporarily unavailable. Please try again later.';
      default:
        if (status >= 500) {
          return 'Server error. Please try again later.';
        }
        return fallback;
    }
  }

  return fallback;
}
