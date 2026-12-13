import React from 'react';
import { KeyboardAvoidingView, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button, FormTextField } from '../../../components';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { getApiErrorMessage } from '../../../services/apiError';
import { makeStyles, spacing } from '../../../theme';
import { useAddUserMutation, type NewUser } from '../authApi';
import { registerSchema, type RegisterForm } from '../schemas';

export function RegisterScreen({
  navigation,
}: AuthStackScreenProps<'Register'>) {
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  const [addUser] = useAddUserMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterForm) => {
    // "Confirm password" is only for the form; the server doesn't need it.
    const newUser: NewUser = {
      firstName: values.firstName,
      lastName: values.lastName,
      username: values.username,
      email: values.email,
      password: values.password,
    };
    try {
      const user = await addUser(newUser).unwrap();
      // Go back to Login (it's already under this screen) and tell it which
      // username was created, so it can show the success message.
      navigation.popTo('Login', { registeredUsername: user.username });
    } catch (error) {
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
          Join BookNest
        </Text>

        <FormTextField
          control={control}
          name="firstName"
          label="First name"
          autoComplete="given-name"
          testID="register-first-name"
        />
        <FormTextField
          control={control}
          name="lastName"
          label="Last name"
          autoComplete="family-name"
          testID="register-last-name"
        />
        <FormTextField
          control={control}
          name="username"
          label="Username"
          leftIcon="user"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username-new"
          testID="register-username"
        />
        <FormTextField
          control={control}
          name="email"
          label="Email"
          leftIcon="mail"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          testID="register-email"
        />
        <FormTextField
          control={control}
          name="password"
          label="Password"
          leftIcon="lock"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          testID="register-password"
        />
        <FormTextField
          control={control}
          name="confirmPassword"
          label="Confirm password"
          leftIcon="lock"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          testID="register-confirm-password"
        />

        {errors.root?.message ? (
          <Text style={styles.formError} accessibilityRole="alert">
            {errors.root.message}
          </Text>
        ) : null}

        <Button
          title="Create account"
          icon="user-plus"
          loading={isSubmitting}
          onPress={handleSubmit(onSubmit)}
        />
        <Button
          title="Back to login"
          variant="secondary"
          onPress={() => navigation.goBack()}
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
    gap: spacing.lg,
    padding: spacing.xl,
  },
  title: {
    ...typography.title,
  },
  formError: {
    ...typography.body,
    color: colors.error,
  },
}));
