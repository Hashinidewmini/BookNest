import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, sizes, spacing, typography } from '../theme';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

type EmptyStateProps = {
  title: string;
  message?: string;
  icon?: IconName;
  /** Optional button, e.g. "Search for books" on an empty favourites list. */
  action?: { label: string; onPress: () => void };
  testID?: string;
};

export function EmptyState({
  title,
  message,
  icon = 'book-open',
  action,
  testID,
}: EmptyStateProps) {
  return (
    <View testID={testID} style={styles.container}>
      <Icon name={icon} size={sizes.icon.xl} color={colors.textMuted} />
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {action ? (
        <Button
          title={action.label}
          onPress={action.onPress}
          variant="secondary"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  title: {
    ...typography.subtitle,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
