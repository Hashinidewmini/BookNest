import { combineReducers, configureStore } from '@reduxjs/toolkit';

import { authApi } from '../features/auth/authApi';
import { authReducer } from '../features/auth/authSlice';
import { booksApi } from '../features/books/booksApi';
import { favouritesReducer } from '../features/favourites/favouritesSlice';

const rootReducer = combineReducers({
  // Slices: data the app owns (who is logged in, which books are favourites).
  auth: authReducer,
  favourites: favouritesReducer,
  // Each RTK Query API keeps its cache under its own key.
  [authApi.reducerPath]: authApi.reducer,
  [booksApi.reducerPath]: booksApi.reducer,
});

/** The shape of the whole Redux state, worked out from the reducers. */
export type RootState = ReturnType<typeof rootReducer>;

/**
 * Builds a new Redux store.
 * The app uses one store (below). Tests call `makeStore()` to get a fresh,
 * empty store each time, so cached data from one test can't affect another.
 * Tests can also pass `preloadedState`, e.g. to start already logged in.
 */
export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    // The API middleware does the async work: sending requests, caching,
    // and removing cached data that no screen uses any more.
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(authApi.middleware, booksApi.middleware),
  });
}

export const store = makeStore();

/** The store's `dispatch` type, which also accepts thunks and RTK Query actions. */
export type AppDispatch = typeof store.dispatch;
