import type { Book } from '../src/features/books/book';
import {
  addFavourite,
  favouritesReducer,
  type FavouritesState,
  removeFavourite,
  selectFavouriteList,
  selectIsFavourite,
  toggleFavourite,
} from '../src/features/favourites/favouritesSlice';

const hobbit: Book = {
  id: 'OL27482W',
  title: 'The Hobbit',
  authors: ['J.R.R. Tolkien'],
  coverId: 14627509,
  firstPublishYear: 1937,
};

const dune: Book = {
  id: 'OL893415W',
  title: 'Dune',
  authors: ['Frank Herbert'],
  coverId: 11481354,
  firstPublishYear: 1965,
};

// The reducer's starting state (what an empty store has).
const empty = favouritesReducer(undefined, { type: 'init' });

/** Wraps a slice state the way selectors expect: `{ favourites: ... }`. */
const asRoot = (favourites: FavouritesState) => ({ favourites });

afterEach(() => {
  jest.restoreAllMocks();
});

test('starts with no favourites', () => {
  expect(empty).toEqual({ items: {} });
});

test('add saves the book with the time it was added (set in prepare)', () => {
  jest.spyOn(Date, 'now').mockReturnValue(1000);

  const action = addFavourite(hobbit);
  // The time is already in the action, so the reducer itself stays pure.
  expect(action.payload).toEqual({ ...hobbit, addedAt: 1000 });

  const state = favouritesReducer(empty, action);
  expect(state.items[hobbit.id]).toEqual({ ...hobbit, addedAt: 1000 });
});

test('remove deletes a book by its work ID', () => {
  const added = favouritesReducer(empty, addFavourite(hobbit));

  const removed = favouritesReducer(added, removeFavourite(hobbit.id));

  expect(removed.items).toEqual({});
});

test('toggling adds a book, and toggling again removes it', () => {
  const added = favouritesReducer(empty, toggleFavourite(hobbit));
  expect(added.items[hobbit.id]).toMatchObject(hobbit);

  const removed = favouritesReducer(added, toggleFavourite(hobbit));
  expect(removed.items).toEqual({});
});

test('selectIsFavourite checks one book', () => {
  const state = asRoot(favouritesReducer(empty, addFavourite(hobbit)));

  expect(selectIsFavourite(state, hobbit.id)).toBe(true);
  expect(selectIsFavourite(state, 'OL1W')).toBe(false);
});

test('selectFavouriteList is newest first and reuses the same array', () => {
  const now = jest.spyOn(Date, 'now');
  now.mockReturnValueOnce(1000);
  let favourites = favouritesReducer(empty, addFavourite(hobbit));
  now.mockReturnValueOnce(2000);
  favourites = favouritesReducer(favourites, addFavourite(dune));
  const state = asRoot(favourites);

  const list = selectFavouriteList(state);

  expect(list.map(book => book.title)).toEqual(['Dune', 'The Hobbit']);
  // Nothing changed, so the remembered result comes back (no re-render).
  expect(selectFavouriteList(asRoot(favourites))).toBe(list);
});
