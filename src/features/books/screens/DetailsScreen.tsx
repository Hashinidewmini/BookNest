import React, { useMemo } from 'react';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip, ErrorState, Loader } from '../../../components';
import type {
  HomeStackParamList,
  HomeStackScreenProps,
} from '../../../navigation/types';
import { getApiErrorMessage } from '../../../services/apiError';
import { colors, spacing, typography } from '../../../theme';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import type { FavouriteBook } from '../../favourites/favouritesSlice';
import { useGetWorkQuery } from '../booksApi';
import { BookCover } from '../components/BookCover';

/**
 * One book's details. It gets only the work ID from navigation and fetches
 * the rest itself, so the data is always fresh (and cached by RTK Query).
 */
export function DetailsScreen({ route }: HomeStackScreenProps<'Details'>) {
  const { workId } = route.params;
  const { data: book, isLoading, isError, error, refetch } =
    useGetWorkQuery(workId);

  if (isLoading) {
    return <Loader message="Loading book" />;
  }

  if (isError || !book) {
    return (
      <ErrorState message={getApiErrorMessage(error)} onRetry={refetch} />
    );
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
 * The heart in the Details header. It asks RTK Query for the same work as the
 * screen. That doesn't send a second request: both share one cached result.
 */
function DetailsFavouriteButton({ workId }: { workId: string }) {
  const { data: book } = useGetWorkQuery(workId);

  // What the heart saves. `null` until the book has loaded (button disabled).
  const favourite = useMemo<FavouriteBook | null>(
    () =>
      book ? { id: book.id, title: book.title, coverId: book.coverId } : null,
    [book],
  );

  return <FavouriteButton id={workId} book={favourite} />;
}

/**
 * Header options for the Details screen, used by HomeStack.
 * It lives outside any component, so React never sees a new component type.
 */
export function detailsScreenOptions({
  route,
}: {
  route: RouteProp<HomeStackParamList, 'Details'>;
}): NativeStackNavigationOptions {
  return {
    title: 'Book details',
    headerRight: () => <DetailsFavouriteButton workId={route.params.workId} />,
  };
}

const styles = StyleSheet.create({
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
});
