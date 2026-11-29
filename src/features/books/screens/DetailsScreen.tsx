import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { HomeStackScreenProps } from '../../../navigation/types';
import { colors, spacing, typography } from '../../../theme';

/**
 * Placeholder. It receives only the work ID; later it will fetch the full
 * book with an RTK Query hook, so the data is always fresh and cached.
 */
export function DetailsScreen({ route }: HomeStackScreenProps<'Details'>) {
  const { workId } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        Book details
      </Text>
      <Text style={styles.body}>Work ID: {workId}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  title: {
    ...typography.title,
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
  },
});
