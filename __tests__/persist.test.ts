import { type Persistor, persistStore } from 'redux-persist';

import { persistStorage } from '../src/app/persist';
import { makeStore, persistor as appPersistor } from '../src/app/store';
import type { Book } from '../src/features/books/book';
import { addFavourite } from '../src/features/favourites/favouritesSlice';
import { setThemeMode } from '../src/theme/themeSlice';

// These tests use the official in-memory AsyncStorage fake (see jest.setup.js),
// so "saving to the phone" really happens, just in memory.

const emily = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
};

const hobbit: Book = {
  id: 'OL27482W',
  title: 'The Hobbit',
  authors: ['J.R.R. Tolkien'],
  coverId: 14627509,
  firstPublishYear: 1937,
};

type TestStore = ReturnType<typeof makeStore>;

/** Starts redux-persist for a store and waits until saved data is loaded. */
function startPersisting(store: TestStore): Promise<Persistor> {
  return new Promise(resolve => {
    const persistor = persistStore(store, null, () => resolve(persistor));
  });
}

beforeAll(async () => {
  // Importing store.ts also starts the app's own persistor on the same
  // storage. Pause it, so it can't write over what these tests save.
  await new Promise<void>(resolve => {
    const waitUntilLoaded = () =>
      appPersistor.getState().bootstrapped
        ? resolve()
        : setTimeout(waitUntilLoaded, 5);
    waitUntilLoaded();
  });
  appPersistor.pause();
  await appPersistor.flush();
});

beforeEach(async () => {
  await persistStorage.clear();
});

test('saves only favourites and the theme choice, never the auth token', async () => {
  const store = makeStore({
    auth: { user: emily, token: 'secret-token', status: 'ready' },
  });
  const persistor = await startPersisting(store);

  store.dispatch(addFavourite(hobbit));
  store.dispatch(setThemeMode('dark'));
  // Writes happen a moment later; flush makes them happen now.
  await persistor.flush();

  const keys = await persistStorage.getAllKeys();
  expect([...keys].sort()).toEqual(['persist:favourites', 'persist:theme']);

  const favourites = await persistStorage.getItem('persist:favourites');
  expect(favourites).toContain('The Hobbit');
  const theme = await persistStorage.getItem('persist:theme');
  expect(theme).toContain('dark');

  // Neither saved item contains anything from the login.
  for (const saved of [favourites, theme]) {
    expect(saved).not.toContain('secret-token');
    expect(saved).not.toContain('emilys');
  }
});

test('a new store loads the saved theme choice back', async () => {
  const firstStore = makeStore();
  const firstPersistor = await startPersisting(firstStore);
  firstStore.dispatch(setThemeMode('dark'));
  await firstPersistor.flush();

  // Like reopening the app: starts as "system", then loads "dark".
  const secondStore = makeStore();
  expect(secondStore.getState().theme.mode).toBe('system');
  await startPersisting(secondStore);

  expect(secondStore.getState().theme.mode).toBe('dark');
});

test('a new store loads the saved favourites back (rehydration)', async () => {
  // First "app session": favourite a book, then it's saved.
  const firstStore = makeStore();
  const firstPersistor = await startPersisting(firstStore);
  firstStore.dispatch(addFavourite(hobbit));
  await firstPersistor.flush();

  // Second "app session": a brand-new, empty store, like after a restart.
  const secondStore = makeStore();
  expect(secondStore.getState().favourites.items).toEqual({});
  await startPersisting(secondStore);

  expect(secondStore.getState().favourites.items[hobbit.id]).toMatchObject(
    hobbit,
  );
});
