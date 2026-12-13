import React from 'react';
import { Pressable, Text } from 'react-native';

import { makeStyles, radius, sizes, spacing, useTheme } from '../theme';
import { Icon, type IconName } from './Icon';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  testID?: string;
  /**
   * What a screen reader calls the chip. Defaults to "button". Use "radio"
   * when the chips are a "pick one" group (e.g. System / Light / Dark).
   */
  accessibilityRole?: 'button' | 'radio';
};

// The chip *looks* 32pt tall. hitSlop adds invisible touch area above and below
// so the tappable area is still 44pt (the accessibility rule).
const extraTouch = (sizes.minTouch - sizes.chipHeight) / 2;
const hitSlop = { top: extraTouch, bottom: extraTouch, left: 0, right: 0 };

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  testID,
  accessibilityRole = 'button',
}: ChipProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const contentColor = selected ? colors.onAccent : colors.text;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={!onPress}
      hitSlop={hitSlop}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={label}
      // A radio is "checked"; a button is "selected".
      accessibilityState={
        accessibilityRole === 'radio' ? { checked: selected } : { selected }
      }
      style={({ pressed }) => [
        styles.base,
        selected && styles.selected,
        pressed && (selected ? styles.selectedPressed : styles.pressed),
      ]}
    >
      {icon ? (
        <Icon name={icon} size={sizes.icon.sm} color={contentColor} />
      ) : null}
      <Text style={[styles.label, { color: contentColor }]}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors, typography }) => ({
  base: {
    minHeight: sizes.chipHeight,
    minWidth: sizes.minTouch,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  selected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  selectedPressed: {
    backgroundColor: colors.accentPressed,
    borderColor: colors.accentPressed,
  },
  pressed: {
    backgroundColor: colors.surfacePressed,
  },
  label: {
    ...typography.caption,
  },
}));
