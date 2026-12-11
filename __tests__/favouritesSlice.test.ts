import {
  type FavouriteBook,
  favouritesReducer,
  selectFavourites,
  selectIsFavourite,
  toggleFavourite,
} from '../src/features/favourites/favouritesSlice';

const hobbit: FavouriteBook = {
  id: 'OL27482W',
  title: 'The Hobbit',
  coverId: 14627509,
};

// The reducer's starting state (what an empty store has).
const empty = favouritesReducer(undefined, { type: 'init' });

test('starts with no favourites', () => {
  expect(empty).toEqual({ items: {} });
});

test('toggling adds a book, and toggling again removes it', () => {
  const added = favouritesReducer(empty, toggleFavourite(hobbit));
  expect(added.items[hobbit.id]).toEqual(hobbit);

  const removed = favouritesReducer(added, toggleFavourite(hobbit));
  expect(removed.items).toEqual({});
});

test('selectors read the favourites part of the state', () => {
  const state = {
    favourites: favouritesReducer(empty, toggleFavourite(hobbit)),
  };

  expect(selectIsFavourite(state, hobbit.id)).toBe(true);
  expect(selectIsFavourite(state, 'OL1W')).toBe(false);
  expect(selectFavourites(state)).toEqual({ [hobbit.id]: hobbit });
});
