import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { Book } from '../books/book';

/**
 * A saved favourite: the same small summary as a search result (`Book`),
 * so the Favourites list can reuse BookCard, plus when it was added.
 */
export type FavouriteBook = Book & {
  /** When it was favourited (ms since 1970). Used to show newest first. */
  addedAt: number;
};

/**
 * Favourite books, keyed by work ID, so "is this a favourite?" is a quick
 * lookup. This slice (and only this slice) is saved to AsyncStorage with
 * redux-persist, so favourites survive closing the app (see store.ts).
 */
export type FavouritesState = {
  items: Record<string, FavouriteBook>;
};

const initialState: FavouritesState = {
  items: {},
};

/**
 * Reducers must be "pure": same input, same output. `Date.now()` is different
 * every time, so it can't go inside a reducer. A `prepare` callback runs first,
 * while the action is being created, and adds the time to the action instead.
 */
const withAddedAt = (book: Book) => ({
  payload: { ...book, addedAt: Date.now() },
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite: {
      reducer(state, action: PayloadAction<FavouriteBook>) {
        state.items[action.payload.id] = action.payload;
      },
      prepare: withAddedAt,
    },
    removeFavourite(state, action: PayloadAction<string>) {
      delete state.items[action.payload];
    },
    /** Adds the book if it isn't a favourite yet, otherwise removes it. */
    toggleFavourite: {
      reducer(state, action: PayloadAction<FavouriteBook>) {
        const book = action.payload;
        if (state.items[book.id]) {
          delete state.items[book.id];
        } else {
          state.items[book.id] = book;
        }
      },
      prepare: withAddedAt,
    },
  },
});

export const { addFavourite, removeFavourite, toggleFavourite } =
  favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;

// ----- Selectors -----
// They only need the `favourites` part of the state, so they don't import the
// whole store type (that would make the store and this file import each other).
type StateWithFavourites = { favourites: FavouritesState };

export const selectIsFavourite = (state: StateWithFavourites, id: string) =>
  Boolean(state.favourites.items[id]);

const selectItems = (state: StateWithFavourites) => state.favourites.items;

/**
 * All favourites as a list, newest first.
 * `createSelector` remembers the last result: while `items` hasn't changed it
 * returns the same array, so the list screen doesn't re-render for nothing.
 */
export const selectFavouriteList = createSelector([selectItems], items =>
  Object.values(items).sort((a, b) => b.addedAt - a.addedAt),
);
