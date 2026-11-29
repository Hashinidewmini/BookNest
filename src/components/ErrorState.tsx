import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, sizes, spacing, typography } from '../theme';
import { Button } from './Button';
import { Icon } from './Icon';

type ErrorStateProps = {
  message?: string;
  /** Called when the user taps Retry, e.g. RTK Query's `refetch`. */
  onRetry: () => void;
  testID?: string;
};

export function ErrorState({
  message = 'Something went wrong. Please try again.',
  onRetry,
  testID,
}: ErrorStateProps) {
  return (
    <View testID={testID} style={styles.container}>
      <Icon name="alert-circle" size={sizes.icon.xl} color={colors.error} />
      <Text style={styles.message} accessibilityLiveRegion="polite">
        {message}
      </Text>
      <Button
        title="Retry"
        icon="refresh-cw"
        onPress={onRetry}
        testID={testID ? `${testID}-retry` : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  message: {
    ...typography.body,
    textAlign: 'center',
  },
});
