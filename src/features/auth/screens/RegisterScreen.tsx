import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../../components';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { colors, spacing, typography } from '../../../theme';

/** Placeholder: the real form (react-hook-form + zod) comes later. */
export function RegisterScreen({
  navigation,
}: AuthStackScreenProps<'Register'>) {
  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        Join BookNest
      </Text>
      <Text style={styles.body}>The sign-up form will go here.</Text>
      <Button
        title="Back to login"
        variant="secondary"
        onPress={() => navigation.goBack()}
      />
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
