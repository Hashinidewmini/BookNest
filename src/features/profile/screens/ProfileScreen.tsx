import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Avatar, Button, EmptyState, Icon } from '../../../components';
import { logout, selectUser } from '../../auth/authSlice';
import { colors, spacing, typography } from '../../../theme';

/** Shows who is logged in, with a Log out button. */
export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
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

const styles = StyleSheet.create({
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
  logout: {
    alignSelf: 'stretch',
    marginTop: spacing.xl,
  },
});
