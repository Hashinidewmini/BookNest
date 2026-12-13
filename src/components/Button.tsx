import React from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';

import {
  makeStyles,
  type ColorName,
  radius,
  sizes,
  spacing,
  useTheme,
} from '../theme';
import { Icon, type IconName } from './Icon';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
};

/** Which theme colour each variant's text and icon use. */
const textColorName: Record<ButtonVariant, ColorName> = {
  primary: 'onPrimary',
  secondary: 'primary',
  ghost: 'primary',
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  testID,
}: ButtonProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  // While loading, the button can't be pressed again (stops double submits).
  const isInactive = disabled || loading;
  const textColor = isInactive
    ? colors.onDisabled
    : colors[textColorName[variant]];

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles[`${variant}Pressed`],
        isInactive && styles.inactive,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon ? <Icon name={icon} color={textColor} /> : null}
          <Text style={[styles.label, { color: textColor }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors, typography }) => ({
  base: {
    minHeight: sizes.minTouch,
    minWidth: sizes.minTouch,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  label: {
    ...typography.button,
  },
  inactive: {
    backgroundColor: colors.disabled,
    borderColor: colors.disabled,
  },

  // One style per variant...
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.primary,
  },
  ghost: {
    backgroundColor: colors.transparent,
  },

  // ...and one for each variant while it is pressed.
  primaryPressed: {
    backgroundColor: colors.primaryPressed,
  },
  secondaryPressed: {
    backgroundColor: colors.surfacePressed,
  },
  ghostPressed: {
    backgroundColor: colors.surfacePressed,
  },
}));
