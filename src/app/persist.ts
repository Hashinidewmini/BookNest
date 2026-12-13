import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import type { PersistConfig } from 'redux-persist';

import type { FavouritesState } from '../features/favourites/favouritesSlice';
import type { ThemeState } from '../theme/themeSlice';

/**
 * Where redux-persist saves data on the phone: an AsyncStorage database
 * called "booknest". It has the `getItem` / `setItem` / `removeItem`
 * functions redux-persist needs. Data stays there after the app closes.
 */
export const persistStorage = createAsyncStorage('booknest');

/**
 * Only favourites and the theme choice are saved. Auth is NOT saved here on purpose:
 * the login token lives in the Keychain (encrypted), never in AsyncStorage.
 *
 * - `key`: saved as "persist:favourites" in storage.
 * - `version`: bump it (and add a `migrate`) if the saved shape ever changes.
 */
export const favouritesPersistConfig: PersistConfig<FavouritesState> = {
  key: 'favourites',
  storage: persistStorage,
  version: 1,
};

/** The Appearance choice (System / Light / Dark), saved as "persist:theme". */
export const themePersistConfig: PersistConfig<ThemeState> = {
  key: 'theme',
  storage: persistStorage,
  version: 1,
};
