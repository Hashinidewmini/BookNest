import React from 'react';
import { FlatList, StyleSheet } from 'react-native';

import { useAppSelector } from '../../../app/hooks';
import { EmptyState } from '../../../components';
import type { FavouritesStackScreenProps } from '../../../navigation/types';
import { spacing } from '../../../theme';
import { BookCard } from '../../books/components/BookCard';
import { selectFavouriteList } from '../favouritesSlice';

/**
 * The saved books, newest first. They come from the Redux store (saved on the
 * phone by redux-persist), not from the internet, so this list has no network
 * loading or error state. While the saved data loads, App.tsx's PersistGate
 * shows a spinner instead. Tapping a heart here removes that book.
 */
export function FavouritesScreen({
  navigation,
}: FavouritesStackScreenProps<'FavouritesList'>) {
  const favourites = useAppSelector(selectFavouriteList);

  if (favourites.length === 0) {
    return (
      <EmptyState
        icon="heart"
        title="No favourites yet"
        message="Tap the heart on any book to save it here."
        action={{
          label: 'Find books',
          // Switches to the Home tab and shows its first screen.
          onPress: () => navigation.navigate('HomeTab', { screen: 'Home' }),
        }}
      />
    );
  }

  return (
    <FlatList
      testID="favourites-list"
      data={favourites}
      keyExtractor={book => book.id}
      renderItem={({ item }) => (
        <BookCard
          book={item}
          onPress={() => navigation.navigate('Details', { workId: item.id })}
        />
      )}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
    padding: spacing.lg,
  },
});
