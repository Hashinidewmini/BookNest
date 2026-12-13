import React, { useState } from 'react';
import { Image, View } from 'react-native';

import { Icon } from '../../../components';
import { makeStyles, radius, sizes, useTheme } from '../../../theme';
import { getCoverUrl } from '../book';

type BookCoverProps = {
  coverId: number | null;
  /** M for list cards, L for the big cover on the Details screen. */
  size?: 'M' | 'L';
};

/**
 * A book cover, or a placeholder with a book icon when there is no cover
 * or the image fails to download. Used by both BookCard and DetailsScreen.
 */
export function BookCover({ coverId, size = 'M' }: BookCoverProps) {
  const [failed, setFailed] = useState(false);
  const styles = useStyles();
  const { colors } = useTheme();
  const coverUrl =
    coverId !== null && !failed ? getCoverUrl(coverId, size) : null;
  const style = size === 'L' ? styles.large : styles.medium;

  if (!coverUrl) {
    return (
      <View testID="book-cover-placeholder" style={style}>
        <Icon
          name="book"
          size={size === 'L' ? sizes.icon.xl : sizes.icon.lg}
          color={colors.textMuted}
        />
      </View>
    );
  }

  return (
    <Image
      testID="book-cover"
      source={{ uri: coverUrl }}
      style={style}
      onError={() => setFailed(true)}
      // The title next to the cover already says which book it is.
      accessible={false}
    />
  );
}

const useStyles = makeStyles(({ colors }) => {
  const base = {
    borderRadius: radius.sm,
    // Grey while the image downloads, and behind the placeholder icon.
    backgroundColor: colors.surfacePressed,
    alignItems: 'center',
    justifyContent: 'center',
  } as const;

  return {
    medium: {
      ...base,
      width: sizes.cover.width,
      height: sizes.cover.height,
    },
    large: {
      ...base,
      width: sizes.coverLarge.width,
      height: sizes.coverLarge.height,
      borderRadius: radius.md,
    },
  };
});
