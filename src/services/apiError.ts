/**
 * Turns an RTK Query error into a short message to show the user.
 *
 * RTK Query errors come in two shapes:
 * - the server answered with an error, e.g. `{ status: 400, data: { message: 'Invalid credentials' } }`
 * - the request never reached the server, e.g. `{ status: 'FETCH_ERROR', error: '...' }`
 */
export function getApiErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    if (error.status === 'FETCH_ERROR') {
      return "Can't reach the server. Check your connection.";
    }
    // DummyJSON puts a readable reason in `data.message`.
    if ('data' in error) {
      const { data } = error;
      if (
        typeof data === 'object' &&
        data !== null &&
        'message' in data &&
        typeof data.message === 'string'
      ) {
        return data.message;
      }
    }
    // E.g. Open Library answers 404 for a work ID that doesn't exist.
    if (error.status === 404) {
      return "We couldn't find what you were looking for.";
    }
  }
  return 'Something went wrong. Please try again.';
}
