import { cubicBezier } from 'react-native-reanimated';

import { motion } from './tokens';

/**
 * Shared motion (PLAN Phase 7, step 28). Reanimated CSS transitions only: they run on the UI
 * thread, and nothing here animates layout (height, width, margin). Every user of these checks
 * `useReducedMotion()` and drops scale and rotation when it is on.
 */

/** Strong ease-out for anything entering or answering a press. */
export const easeOut = cubicBezier(0.23, 1, 0.32, 1);
/** For something moving on screen (a chevron turning). */
export const easeInOut = cubicBezier(0.77, 0, 0.175, 1);

/** Scale of a button-like control while a finger is on it. */
export const pressedScale = 0.97;

/** Press feedback: transform only, so the press never costs a layout pass. */
export const pressTransition = {
  transitionProperty: 'transform',
  transitionDuration: motion.fast,
  transitionTimingFunction: easeOut,
} as const;

/** A short swell of an icon whose state the reader just turned on (bookmark saved). */
export const popAnimation = {
  animationName: {
    '0%': { transform: [{ scale: 1 }] },
    '45%': { transform: [{ scale: 1.18 }] },
    '100%': { transform: [{ scale: 1 }] },
  },
  animationDuration: motion.normal,
  animationTimingFunction: easeOut,
} as const;
