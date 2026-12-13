import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { makeStyles, radius, sizes, spacing } from '../../../theme';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { type Book, formatAuthors } from '../book';
import { BookCover } from './BookCover';

type BookCardProps = {
  book: Book;
  onPress: () => void;
};

/**
 * One book in a list: cover on the left, title, author and year in the middle,
 * and a favourite heart on the right.
 *
 * The heart is a separate button *next to* the pressable area, not inside it.
 * A button inside a button can't be reached by screen readers, and a tap on
 * the heart would also open the book.
 */
export function BookCard({ book, onPress }: BookCardProps) {
  const styles = useStyles();
  const authors = formatAuthors(book.authors);

  // Screen readers read the whole card as one sentence.
  const label = [`${book.title} by ${authors}`, book.firstPublishYear]
    .filter(Boolean)
    .join(', ');

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <BookCover coverId={book.coverId} size="M" />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {book.title}
          </Text>
          <Text style={styles.authors} numberOfLines={1}>
            {authors}
          </Text>
          {book.firstPublishYear !== null ? (
            <Text style={styles.year}>{book.firstPublishYear}</Text>
          ) : null}
        </View>
      </Pressable>
      <View style={styles.heart}>
        <FavouriteButton id={book.id} book={book} />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, typography }) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    // Keeps the pressed colour inside the rounded corners.
    overflow: 'hidden',
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  pressed: {
    backgroundColor: colors.surfacePressed,
  },
  heart: {
    padding: spacing.xs,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.subtitle,
  },
  authors: {
    ...typography.body,
    color: colors.textMuted,
  },
  year: {
    ...typography.caption,
  },
}));
