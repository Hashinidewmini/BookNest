import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../../components';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { colors, spacing, typography } from '../../../theme';

/** A real Open Library work ID ("The Lord of the Rings"), used until search exists. */
const SAMPLE_WORK_ID = 'OL27448W';

/** Placeholder: smart search will live here. */
export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        Find your next book
      </Text>
      <Text style={styles.body}>Smart search will go here.</Text>
      <Button
        title="Open sample book"
        icon="book-open"
        onPress={() =>
          navigation.navigate('Details', { workId: SAMPLE_WORK_ID })
        }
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
