import React from 'react';
import {
  Feather,
  type FeatherIconName,
} from '@react-native-vector-icons/feather/static';

import { sizes, useTheme } from '../theme';

/** Any valid Feather icon name, e.g. 'search' or 'book-open'. Typos fail type-checking. */
export type IconName = FeatherIconName;

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  testID?: string;
};

/**
 * The only place in the app that imports the icon library.
 * Icons are decorative here, so screen readers skip them;
 * the button or text next to an icon carries the meaning.
 */
export function Icon({
  name,
  size = sizes.icon.md,
  color,
  testID,
}: IconProps) {
  const { colors } = useTheme();
  return (
    <Feather
      name={name}
      size={size}
      // No colour given: use the theme's text colour (dark or light).
      color={color ?? colors.text}
      testID={testID}
      accessible={false}
      importantForAccessibility="no"
    />
  );
}
