import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, sizes, spacing, typography } from '../theme';
import { Icon, type IconName } from './Icon';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  testID?: string;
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
}: ChipProps) {
  const contentColor = selected ? colors.onAccent : colors.text;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={!onPress}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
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

const styles = StyleSheet.create({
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
});
