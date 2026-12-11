/** Fixed sizes that aren't spacing. */
export const sizes = {
  /** Minimum height/width of anything the user can tap (accessibility rule). */
  minTouch: 44,
  /** Width and height of the round profile picture. */
  avatar: 96,
  /** Visual height of a chip; hitSlop makes up the rest of minTouch. */
  chipHeight: 32,
  /** Book cover thumbnail in a list card (2:3, the shape of a book). */
  cover: {
    width: 64,
    height: 96,
  },
  /** Big cover at the top of the Details screen (same 2:3 shape). */
  coverLarge: {
    width: 160,
    height: 240,
  },
  /** Thickness of borders on inputs and outlined buttons. */
  borderWidth: 1,
  icon: {
    sm: 16,
    md: 20,
    lg: 24,
    xl: 48,
  },
} as const;
