import React, { useEffect } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useAppDispatch } from '../../../app/hooks';
import { Button, FormTextField, Icon } from '../../../components';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { getApiErrorMessage } from '../../../services/apiError';
import {
  makeStyles,
  radius,
  sizes,
  spacing,
  useTheme,
} from '../../../theme';
import { useLoginMutation } from '../authApi';
import { startSession } from '../authSlice';
import { loginSchema, type LoginForm } from '../schemas';

export function LoginScreen({
  navigation,
  route,
}: AuthStackScreenProps<'Login'>) {
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const [login] = useLoginMutation();
  // Set when the user arrives here right after creating an account.
  const registeredUsername = route.params?.registeredUsername;

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  // Coming back from Register: fill in the new username for the user.
  useEffect(() => {
    if (registeredUsername) {
      reset({ username: registeredUsername, password: '' });
    }
  }, [registeredUsername, reset]);

  // Runs only if the zod checks pass. While it runs, `isSubmitting` is true.
  const onSubmit = async (values: LoginForm) => {
    try {
      const response = await login(values).unwrap();
      // Saves the token in Keychain and stores the user in Redux.
      // The app then switches to the logged-in tabs by itself.
      await dispatch(startSession(response)).unwrap();
    } catch (error) {
      // 'root' is a form-wide error, not tied to one field.
      setError('root', { message: getApiErrorMessage(error) });
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding">
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: spacing.xl + insets.bottom },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title} accessibilityRole="header">
          Welcome back
        </Text>

        {registeredUsername ? (
          <View
            style={styles.successBanner}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            <Icon name="check-circle" color={colors.success} />
            <Text style={styles.bannerText}>
              Account created! This demo server doesn't save new accounts, so to
              log in, try the demo user emilys / emilyspass.
            </Text>
          </View>
        ) : null}

        <FormTextField
          control={control}
          name="username"
          label="Username"
          leftIcon="user"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          returnKeyType="next"
          testID="login-username"
        />
        <FormTextField
          control={control}
          name="password"
          label="Password"
          leftIcon="lock"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          returnKeyType="go"
          // Pressing "Go" on the keyboard submits too.
          onSubmitEditing={() => handleSubmit(onSubmit)()}
          testID="login-password"
        />

        {errors.root?.message ? (
          <Text style={styles.formError} accessibilityRole="alert">
            {errors.root.message}
          </Text>
        ) : null}

        <Button
          title="Log in"
          icon="log-in"
          loading={isSubmitting}
          onPress={handleSubmit(onSubmit)}
        />
        <Button
          title="Create an account"
          variant="secondary"
          onPress={() => navigation.navigate('Register')}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles(({ colors, typography }) => ({
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  title: {
    ...typography.title,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: sizes.borderWidth,
    borderColor: colors.success,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  bannerText: {
    ...typography.body,
    flex: 1,
  },
  formError: {
    ...typography.body,
    color: colors.error,
  },
}));
