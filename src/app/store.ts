import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';

import { authApi } from '../features/auth/authApi';
import { authReducer } from '../features/auth/authSlice';
import { booksApi } from '../features/books/booksApi';
import { favouritesReducer } from '../features/favourites/favouritesSlice';
// Imported from the file itself (not '../theme'), so the store doesn't load
// the theme's React components.
import { themeReducer } from '../theme/themeSlice';
import { favouritesPersistConfig, themePersistConfig } from './persist';

const rootReducer = combineReducers({
  // Slices: data the app owns (who is logged in, which books are favourites,
  // which theme the user picked).
  auth: authReducer,
  // Only favourites and the theme are wrapped with persistReducer, so only they
  // are saved to the phone. Auth (token in Keychain) and the API caches are not.
  favourites: persistReducer(favouritesPersistConfig, favouritesReducer),
  theme: persistReducer(themePersistConfig, themeReducer),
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
      getDefaultMiddleware({
        // Redux warns about actions that aren't plain data. redux-persist's own
        // actions carry functions (for its internal callbacks), which is fine,
        // so they are skipped in that check.
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }).concat(authApi.middleware, booksApi.middleware),
  });
}

export const store = makeStore();

/**
 * Starts redux-persist for the app's store: it loads the saved favourites and
 * theme choice ("rehydrates"), then saves them again whenever they change.
 * App.tsx waits for the loading to finish with <PersistGate>.
 */
export const persistor = persistStore(store);

/** The store's `dispatch` type, which also accepts thunks and RTK Query actions. */
export type AppDispatch = typeof store.dispatch;
