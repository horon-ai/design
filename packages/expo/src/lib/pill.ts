/**
 * Optical insets for a pill: a control whose radius is half its height.
 *
 * DESIGN.md 2.2 allows only spacing-scale values and the rungs here came from
 * Figma and `@horon-ai/react` as symmetric paddings. These insets break both on
 * purpose, for `@horon-ai/expo` only, by the owner's call on 2026-11-30: a round
 * end cuts away the corners a square box would have, so equal padding reads as
 * lopsided. Do not round these back onto the scale or copy react's paddings.
 * The web (`@horon-ai/react`) is to adopt the same insets later so app and web match.
 *
 * - Mark side (an icon, caret or check at that end): `(height - mark) / 2`, so the
 *   mark's centre sits on the centre of the round end.
 * - Text side: the base padding plus `radius * (1 - π/4)`, the mean width the
 *   round end shaves off its box.
 *
 * Only the two ends move. The gap between a mark and its label stays each
 * component's own token value (owner's call, 2026-11-30).
 */

/** The share of a quarter square that a quarter circle leaves empty. */
const CORNER = 1 - Math.PI / 4;

/** What sits at the two ends of a pill, in points as painted. */
export type PillContent = {
  /** Outer painted height; the radius is half of it. */
  height: number;
  /** The symmetric horizontal padding the rung would use without the correction. */
  paddingX: number;
  /** Size of the mark at the start edge (icon, caret, check); omit when text meets that edge. */
  start?: number;
  /** Size of the mark at the end edge; omit when text meets that edge. */
  end?: number;
  /** Border width drawn inside the height, taken off both insets. @default 0 */
  border?: number;
};

/** Logical insets: `paddingStart`/`paddingEnd` flip with the layout direction. */
export type PillInsets = { paddingStart: number; paddingEnd: number };

/** The optical end insets of a pill. */
export function pillInsets({ height, paddingX, start, end, border = 0 }: PillContent): PillInsets {
  const textSide = paddingX + (height / 2) * CORNER;
  const side = (mark: number | undefined) =>
    Math.max(0, (mark === undefined ? textSide : (height - mark) / 2) - border);
  return { paddingStart: side(start), paddingEnd: side(end) };
}
