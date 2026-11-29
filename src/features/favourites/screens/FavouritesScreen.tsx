import React from 'react';

import { EmptyState } from '../../../components';

/** Placeholder: the saved-books list (redux-persist) comes later. */
export function FavouritesScreen() {
  return (
    <EmptyState
      icon="heart"
      title="Favourites"
      message="Books you save will show up here. Coming soon."
    />
  );
}
