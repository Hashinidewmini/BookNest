import React from 'react';
import { Pressable } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Icon } from '../../../components';
import { makeStyles, radius, sizes, useTheme } from '../../../theme';
import type { Book } from '../../books/book';
import { selectIsFavourite, toggleFavourite } from '../favouritesSlice';

type FavouriteButtonProps = {
  /** The book to save. `null` while it's still loading (button disabled). */
  book: Book | null;
  /** Used to look up the state even before the book has loaded. */
  id: string;
  testID?: string;
};

/**
 * Heart button, used on book cards and in the Details header. It reads and
 * changes the favourites state itself, so it updates as soon as it's pressed.
 *
 * Feather has no filled heart, so the colour shows the state:
 * orange = favourite, grey = not a favourite.
 */
export function FavouriteButton({ book, id, testID }: FavouriteButtonProps) {
  const dispatch = useAppDispatch();
  const styles = useStyles();
  const { colors } = useTheme();
  const isFavourite = useAppSelector(state => selectIsFavourite(state, id));

  return (
    <Pressable
      onPress={book ? () => dispatch(toggleFavourite(book)) : undefined}
      disabled={!book}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite ? 'Remove from favourites' : 'Add to favourites'
      }
      accessibilityState={{ selected: isFavourite, disabled: !book }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon
        name="heart"
        size={sizes.icon.lg}
        color={isFavourite ? colors.accent : colors.textMuted}
      />
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  // At least 44×44 so it's easy to tap (accessibility rule).
  button: {
    minWidth: sizes.minTouch,
    minHeight: sizes.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  pressed: {
    backgroundColor: colors.surfacePressed,
  },
}));
