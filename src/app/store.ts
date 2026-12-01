import { configureStore } from '@reduxjs/toolkit';

import { authApi } from '../features/auth/authApi';
import { booksApi } from '../features/books/booksApi';

/**
 * Builds a new Redux store.
 * The app uses one store (below). Tests call `makeStore()` to get a fresh,
 * empty store each time, so cached data from one test can't affect another.
 */
export function makeStore() {
  return configureStore({
    reducer: {
      // Each RTK Query API keeps its cache under its own key.
      [authApi.reducerPath]: authApi.reducer,
      [booksApi.reducerPath]: booksApi.reducer,
      // Slices (e.g. auth, favourites) will be added here later.
    },
    // The API middleware does the async work: sending requests, caching,
    // and removing cached data that no screen uses any more.
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(authApi.middleware, booksApi.middleware),
  });
}

export const store = makeStore();

/** The shape of the whole Redux state, worked out from the store. */
export type RootState = ReturnType<typeof store.getState>;
/** The store's `dispatch` type, which also accepts RTK Query actions. */
export type AppDispatch = typeof store.dispatch;
