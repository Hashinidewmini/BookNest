import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, sizes, spacing, typography } from '../../../theme';
import { type Book, formatAuthors } from '../book';
import { BookCover } from './BookCover';

type BookCardProps = {
  book: Book;
  onPress: () => void;
};

/** One book in a list: cover on the left, title, author and year on the right. */
export function BookCard({ book, onPress }: BookCardProps) {
  const authors = formatAuthors(book.authors);

  // Screen readers read the whole card as one sentence.
  const label = [`${book.title} by ${authors}`, book.firstPublishYear]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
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
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.surfacePressed,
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
});
