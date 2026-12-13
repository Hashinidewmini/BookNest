import React, { useMemo } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { ScrollView, Text, View } from 'react-native';

import { Chip, ErrorState, Loader } from '../../../components';
import type { DetailsParamList } from '../../../navigation/types';
import { getApiErrorMessage } from '../../../services/apiError';
import { makeStyles, spacing } from '../../../theme';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { type Book, type BookDetails, toYear } from '../book';
import { useGetAuthorQuery, useGetWorkQuery } from '../booksApi';
import { BookCover } from '../components/BookCover';

type DetailsRoute = RouteProp<DetailsParamList, 'Details'>;

/**
 * The first author's name, or `undefined` while unknown. Used by both the
 * screen and the header heart; RTK Query sends only one request for both.
 * `skipToken` = "don't fetch yet" (no book loaded, or it has no author).
 */
function useFirstAuthorName(book: BookDetails | undefined) {
  const authorId = book?.authorIds[0];
  const { data } = useGetAuthorQuery(authorId ?? skipToken);
  return data ?? undefined;
}

/**
 * One book's details. It gets only the work ID from navigation and fetches
 * the rest itself, so the data is always fresh (and cached by RTK Query).
 * Both the Home and Favourites stacks show this same screen.
 */
export function DetailsScreen({ route }: { route: DetailsRoute }) {
  const { workId } = route.params;
  const styles = useStyles();
  const {
    data: book,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetWorkQuery(workId);
  const authorName = useFirstAuthorName(book);

  if (isLoading) {
    return <Loader message="Loading book" />;
  }

  if (isError || !book) {
    return <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.coverWrap}>
        <BookCover coverId={book.coverId} size="L" />
      </View>

      <View style={styles.titleBlock}>
        <Text style={styles.title} accessibilityRole="header">
          {book.title}
        </Text>
        {authorName ? <Text style={styles.author}>by {authorName}</Text> : null}
        {book.firstPublishDate ? (
          <Text style={styles.meta}>
            First published {book.firstPublishDate}
          </Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Description
        </Text>
        <Text style={book.description ? styles.body : styles.muted}>
          {book.description ?? 'No description available.'}
        </Text>
      </View>

      {book.subjects.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Subjects
          </Text>
          <View style={styles.chips}>
            {book.subjects.map(subject => (
              // No onPress: these chips only show information.
              <Chip key={subject} label={subject} />
            ))}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

/**
 * The heart in the Details header. It asks RTK Query for the same work (and
 * author) as the screen. That doesn't send second requests: they share the
 * cached results.
 */
function DetailsFavouriteButton({ workId }: { workId: string }) {
  const { data: book } = useGetWorkQuery(workId);
  const authorName = useFirstAuthorName(book);

  // What the heart saves: the same small summary a search result has.
  // `null` until the book has loaded (button disabled).
  const favourite = useMemo<Book | null>(
    () =>
      book
        ? {
            id: book.id,
            title: book.title,
            authors: authorName ? [authorName] : [],
            coverId: book.coverId,
            firstPublishYear: toYear(book.firstPublishDate),
          }
        : null,
    [book, authorName],
  );

  return (
    <FavouriteButton
      id={workId}
      book={favourite}
      testID="details-favourite-button"
    />
  );
}

/**
 * Header options for the Details screen, used by HomeStack and FavouritesStack.
 * It lives outside any component, so React never sees a new component type.
 */
export function detailsScreenOptions({
  route,
}: {
  route: DetailsRoute;
}): NativeStackNavigationOptions {
  return {
    title: 'Book details',
    headerRight: () => <DetailsFavouriteButton workId={route.params.workId} />,
  };
}

const useStyles = makeStyles(({ colors, typography }) => ({
  content: {
    gap: spacing.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  coverWrap: {
    alignItems: 'center',
  },
  titleBlock: {
    gap: spacing.xs,
  },
  title: {
    ...typography.heading,
    textAlign: 'center',
  },
  author: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  meta: {
    ...typography.caption,
    textAlign: 'center',
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.subtitle,
  },
  body: {
    ...typography.body,
  },
  muted: {
    ...typography.body,
    color: colors.textMuted,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
}));
