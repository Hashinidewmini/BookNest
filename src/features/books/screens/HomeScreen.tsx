import React from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';

import { EmptyState, ErrorState, Loader } from '../../../components';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { getApiErrorMessage } from '../../../services/apiError';
import { spacing, typography } from '../../../theme';
import { DEFAULT_SEARCH, useSearchBooksQuery } from '../booksApi';
import { BookCard } from '../components/BookCard';

/** Shows a default list of books. Smart search will be added on top of this. */
export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  // The hook starts the request, and gives back the data plus loading/error flags.
  const { data, isLoading, isError, error, refetch } =
    useSearchBooksQuery(DEFAULT_SEARCH);

  if (isLoading) {
    return <Loader message="Loading books" />;
  }

  if (isError) {
    return (
      <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No books found"
        message="Try again later."
        action={{ label: 'Retry', onPress: refetch }}
      />
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={book => book.id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <Text style={styles.title} accessibilityRole="header">
          Find your next book
        </Text>
      }
      renderItem={({ item }) => (
        <BookCard
          book={item}
          onPress={() => navigation.navigate('Details', { workId: item.id })}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  title: {
    ...typography.title,
  },
});
