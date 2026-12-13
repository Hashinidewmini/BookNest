import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { makeStyles, spacing, useTheme } from '../theme';

type LoaderProps = {
  message?: string;
  testID?: string;
};

/** Full-area loading state for lists and screens. */
export function Loader({ message, testID }: LoaderProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View
      testID={testID}
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityLabel={message ?? 'Loading'}
    >
      <ActivityIndicator size="large" color={colors.accent} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, typography }) => ({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    // Loader can show before the navigation's own background exists
    // (e.g. while saved data loads at startup), so it paints its own.
    backgroundColor: colors.background,
  },
  message: {
    ...typography.body,
    color: colors.textMuted,
  },
}));
