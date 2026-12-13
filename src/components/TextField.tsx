import React, { useState, type ComponentRef, type Ref } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { makeStyles, radius, sizes, spacing, useTheme } from '../theme';
import { Icon, type IconName } from './Icon';

type TextFieldProps = TextInputProps & {
  label: string;
  /** Error message to show under the field (e.g. from react-hook-form + zod). */
  error?: string;
  leftIcon?: IconName;
  /** In React 19, `ref` is a normal prop, so react-hook-form can focus this input. */
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function TextField({
  label,
  error,
  leftIcon,
  ref,
  onFocus,
  onBlur,
  testID,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const styles = useStyles();
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          focused && styles.inputRowFocused,
          error ? styles.inputRowError : null,
        ]}
      >
        {leftIcon ? <Icon name={leftIcon} color={colors.textMuted} /> : null}
        <TextInput
          ref={ref}
          testID={testID}
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...inputProps}
        />
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, typography }) => ({
  container: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.text,
  },
  inputRow: {
    minHeight: sizes.minTouch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  inputRowFocused: {
    borderColor: colors.accent,
  },
  inputRowError: {
    borderColor: colors.error,
  },
  input: {
    ...typography.body,
    flex: 1,
    minHeight: sizes.minTouch,
  },
  error: {
    ...typography.caption,
    color: colors.error,
  },
}));
