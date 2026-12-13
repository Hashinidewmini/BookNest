import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Avatar, Button, Chip, EmptyState, Icon } from '../../../components';
import { logout, selectUser } from '../../auth/authSlice';
import {
  makeStyles,
  selectThemeMode,
  setThemeMode,
  spacing,
  type ThemeMode,
  useTheme,
} from '../../../theme';

/** The three Appearance choices, in the order they are shown. */
const THEME_OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: 'system', label: 'System' },
  { mode: 'light', label: 'Light' },
  { mode: 'dark', label: 'Dark' },
];

/** Shows who is logged in, the Appearance setting, and a Log out button. */
export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const styles = useStyles();
  const { colors } = useTheme();
  const user = useAppSelector(selectUser);
  const themeMode = useAppSelector(selectThemeMode);
  const [loggingOut, setLoggingOut] = useState(false);

  // Shouldn't happen (this tab only exists when logged in), but keeps TypeScript happy.
  if (!user) {
    return <EmptyState icon="user" title="Not logged in" />;
  }

  const fullName = `${user.firstName} ${user.lastName}`;

  const onLogout = () => {
    setLoggingOut(true);
    // Clears Keychain and Redux. The app then switches back to Login by itself.
    dispatch(logout());
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.avatar}>
        <Avatar firstName={user.firstName} lastName={user.lastName} />
      </View>
      <Text style={styles.name} accessibilityRole="header">
        {fullName}
      </Text>
      <Text style={styles.username}>@{user.username}</Text>

      <View style={styles.row}>
        <Icon name="mail" color={colors.textMuted} />
        <Text style={styles.rowText}>{user.email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Appearance
        </Text>
        {/* A "pick one" group: screen readers announce each chip as a radio
            button and say which one is checked. */}
        <View
          style={styles.chips}
          accessibilityRole="radiogroup"
          accessibilityLabel="Appearance"
        >
          {THEME_OPTIONS.map(option => (
            <Chip
              key={option.mode}
              label={option.label}
              selected={themeMode === option.mode}
              onPress={() => dispatch(setThemeMode(option.mode))}
              accessibilityRole="radio"
              testID={`theme-${option.mode}`}
            />
          ))}
        </View>
        <Text style={styles.hint}>
          System follows your phone's dark mode setting.
        </Text>
      </View>

      <View style={styles.logout}>
        <Button
          title="Log out"
          icon="log-out"
          variant="secondary"
          loading={loggingOut}
          onPress={onLogout}
        />
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors, typography }) => ({
  container: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
  },
  avatar: {
    marginBottom: spacing.sm,
  },
  name: {
    ...typography.title,
  },
  username: {
    ...typography.body,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  rowText: {
    ...typography.body,
  },
  section: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  sectionTitle: {
    ...typography.subtitle,
  },
  // The vertical padding leaves room for each chip's invisible touch area
  // (hitSlop), like the subject chips on Home.
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  hint: {
    ...typography.caption,
  },
  logout: {
    alignSelf: 'stretch',
    marginTop: spacing.xl,
  },
}));
