import React from 'react';
import { Text, View } from 'react-native';

import { makeStyles, radius, sizes } from '../theme';

type AvatarProps = {
  firstName: string;
  lastName: string;
};

/** "Emily", "Johnson" → "EJ". Works with a missing name too ("Emily", "" → "E"). */
export function getInitials(firstName: string, lastName: string): string {
  const first = firstName.trim().charAt(0);
  const last = lastName.trim().charAt(0);
  return `${first}${last}`.toUpperCase();
}

/**
 * A round badge with the user's initials, in the app's accent colour.
 * It doesn't need an image from the internet, so it always loads, always
 * looks sharp, and always matches the theme.
 */
export function Avatar({ firstName, lastName }: AvatarProps) {
  const styles = useStyles();
  return (
    <View
      style={styles.circle}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Profile picture of ${firstName} ${lastName}`.trim()}
    >
      <Text style={styles.initials}>{getInitials(firstName, lastName)}</Text>
    </View>
  );
}

const useStyles = makeStyles(({ colors, typography }) => ({
  circle: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    // Orange with dark text: white on orange is hard to read (see colors.ts).
    backgroundColor: colors.accent,
  },
  initials: {
    ...typography.display,
    color: colors.onAccent,
  },
}));
