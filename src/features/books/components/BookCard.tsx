import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../../../components';
import { colors, radius, sizes, spacing, typography } from '../../../theme';
import { type Book, formatAuthors, getCoverUrl } from '../book';

type BookCardProps = {
  book: Book;
  onPress: () => void;
};

/** One book in a list: cover on the left, title, author and year on the right. */
export function BookCard({ book, onPress }: BookCardProps) {
  // If the cover image fails to download, fall back to the placeholder.
  const [coverFailed, setCoverFailed] = useState(false);
  const coverUrl =
    book.coverId !== null && !coverFailed ? getCoverUrl(book.coverId) : null;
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
      {coverUrl ? (
        <Image
          testID="book-cover"
          source={{ uri: coverUrl }}
          style={styles.cover}
          onError={() => setCoverFailed(true)}
          accessible={false}
        />
      ) : (
        <View testID="book-cover-placeholder" style={styles.cover}>
          <Icon name="book" size={sizes.icon.lg} color={colors.textMuted} />
        </View>
      )}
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
  cover: {
    width: sizes.cover.width,
    height: sizes.cover.height,
    borderRadius: radius.sm,
    backgroundColor: colors.surfacePressed,
    alignItems: 'center',
    justifyContent: 'center',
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
