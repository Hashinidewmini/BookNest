import React from 'react';
import { Text, View } from 'react-native';

import { makeStyles, sizes, spacing, useTheme } from '../theme';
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
  const styles = useStyles();
  const { colors } = useTheme();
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

const useStyles = makeStyles(({ colors, typography }) => ({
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
}));
