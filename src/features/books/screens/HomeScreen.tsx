import React, { useState } from 'react';
import { skipToken } from '@reduxjs/toolkit/query/react';
import { FlatList, ScrollView, Text, View } from 'react-native';

import {
  Chip,
  EmptyState,
  ErrorState,
  Loader,
  TextField,
} from '../../../components';
import { useDebounce } from '../../../hooks/useDebounce';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { getApiErrorMessage } from '../../../services/apiError';
import { makeStyles, spacing } from '../../../theme';
import { useSearchBooksQuery } from '../booksApi';
import { BookCard } from '../components/BookCard';
import {
  buildSearchArgs,
  MIN_QUERY_LENGTH,
  noResultsTitle,
  SEARCH_DEBOUNCE_MS,
  type Subject,
  SUBJECTS,
} from '../search';

/** Smart search: debounced text search combined with one subject chip. */
export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const styles = useStyles();
  // What is in the text box right now (changes on every keystroke).
  const [text, setText] = useState('');
  const [subject, setSubject] = useState<Subject | null>(null);

  // The text only "counts" once the user has paused typing for 400 ms.
  const debouncedText = useDebounce(text, SEARCH_DEBOUNCE_MS);
  const args = buildSearchArgs(debouncedText, subject);

  // `skipToken` tells RTK Query not to send a request (text too short).
  // `currentData` only holds results for the *current* search, so old
  // results never show while a new search is loading.
  const { currentData, isFetching, isError, error, refetch } =
    useSearchBooksQuery(args ?? skipToken);

  const subjectLabel = SUBJECTS.find(s => s.value === subject)?.label;
  const hasFilters = text.trim().length > 0 || subject !== null;

  const clearFilters = () => {
    setText('');
    setSubject(null);
  };

  const toggleSubject = (value: Subject) =>
    setSubject(current => (current === value ? null : value));

  function renderResults() {
    if (args === null) {
      return (
        <EmptyState
          icon="search"
          title="Keep typing"
          message={`Type at least ${MIN_QUERY_LENGTH} letters to search.`}
        />
      );
    }
    if (isFetching && !currentData) {
      return <Loader message="Loading books" />;
    }
    if (isError) {
      return (
        <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />
      );
    }
    if (!currentData || currentData.length === 0) {
      return (
        <EmptyState
          icon="search"
          title={noResultsTitle(debouncedText, subjectLabel)}
          message={
            hasFilters
              ? 'Try other words or another subject.'
              : 'Please try again later.'
          }
          action={
            hasFilters
              ? { label: 'Clear filters', onPress: clearFilters }
              : { label: 'Retry', onPress: refetch }
          }
        />
      );
    }
    return (
      <FlatList
        data={currentData}
        keyExtractor={book => book.id}
        contentContainerStyle={styles.list}
        // Taps on a card work even while the keyboard is open,
        // and scrolling the list hides the keyboard.
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        renderItem={({ item }) => (
          <BookCard
            book={item}
            onPress={() => navigation.navigate('Details', { workId: item.id })}
          />
        )}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.searchArea}>
        <Text style={styles.title} accessibilityRole="header">
          Find your next book
        </Text>
        <TextField
          label="Search books"
          leftIcon="search"
          placeholder="Title or author"
          value={text}
          onChangeText={setText}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipRow}
        keyboardShouldPersistTaps="handled"
      >
        {SUBJECTS.map(s => (
          <Chip
            key={s.value}
            label={s.label}
            selected={subject === s.value}
            onPress={() => toggleSubject(s.value)}
          />
        ))}
      </ScrollView>
      <View style={styles.results}>{renderResults()}</View>
    </View>
  );
}

const useStyles = makeStyles(({ typography }) => ({
  screen: {
    flex: 1,
  },
  searchArea: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  title: {
    ...typography.title,
  },
  // Don't let the chip row grow to fill the screen.
  chipRow: {
    flexGrow: 0,
  },
  // The vertical padding leaves room for each chip's invisible touch area
  // (hitSlop): Android ignores touches outside the parent's edges.
  chips: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  results: {
    flex: 1,
  },
  list: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingTop: spacing.sm,
  },
}));
