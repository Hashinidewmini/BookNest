import { colors } from './colors';
import { radius } from './radius';
import { sizes } from './sizes';
import { spacing } from './spacing';
import { fontSize, fontWeight, typography } from './typography';

export { colors, radius, sizes, spacing, fontSize, fontWeight, typography };
export type { ColorName } from './colors';

/** All design tokens in one object, for when that's more convenient. */
export const theme = {
  colors,
  radius,
  sizes,
  spacing,
  fontSize,
  fontWeight,
  typography,
} as const;
