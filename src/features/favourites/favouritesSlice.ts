import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/**
 * What we keep about a favourite: enough to list it later
 * (title and cover) without fetching it again.
 */
export type FavouriteBook = {
  id: string;
  title: string;
  coverId: number | null;
};

/**
 * Favourite books, keyed by work ID, so checking "is this a favourite?"
 * is a quick lookup instead of searching a list.
 *
 * For now this lives only in memory (lost when the app closes). Saving it
 * with redux-persist + AsyncStorage is the next task.
 */
export type FavouritesState = {
  items: Record<string, FavouriteBook>;
};

const initialState: FavouritesState = {
  items: {},
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    /** Adds the book if it isn't a favourite yet, otherwise removes it. */
    toggleFavourite(state, action: PayloadAction<FavouriteBook>) {
      const book = action.payload;
      if (state.items[book.id]) {
        delete state.items[book.id];
      } else {
        state.items[book.id] = book;
      }
    },
  },
});

export const { toggleFavourite } = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;

// ----- Selectors -----
// They only need the `favourites` part of the state, so they don't import the
// whole store type (that would make the store and this file import each other).
type StateWithFavourites = { favourites: FavouritesState };

export const selectIsFavourite = (state: StateWithFavourites, id: string) =>
  Boolean(state.favourites.items[id]);

export const selectFavourites = (state: StateWithFavourites) =>
  state.favourites.items;
