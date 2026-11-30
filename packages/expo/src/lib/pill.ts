import { useWindowDimensions } from "react-native";

import { useHoronTheme, type TextStyleName } from "../provider";
import { MAX_FONT_SCALE } from "./text";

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
 * - Gap between mark and text: `max(vertical padding, base - (lineHeight - capHeight) / 2)`,
 *   so the visible ink, not the line box, sits one base padding from the mark.
 */

/** Pretendard Variable cap height: OS/2 `sCapHeight` 1448 over 2048 units per em. */
export const CAP_HEIGHT_RATIO = 1448 / 2048;

/** The share of a quarter square that a quarter circle leaves empty. */
const CORNER = 1 - Math.PI / 4;

/** What sits inside a pill, in points as painted. */
export type PillContent = {
  /** Outer painted height; the radius is half of it. */
  height: number;
  /** The symmetric horizontal padding the rung would use without the correction. */
  paddingX: number;
  /** Size of the mark at the start edge (icon, dot, check); omit when text meets that edge. */
  start?: number;
  /** Size of the mark at the end edge; omit when text meets that edge. */
  end?: number;
  /** Font size of the label. */
  fontSize: number;
  /** Line height of the label. */
  lineHeight: number;
  /** Border width drawn inside the height, taken off both insets. @default 0 */
  border?: number;
};

/** Logical insets: `paddingStart`/`paddingEnd` flip with the layout direction. */
export type PillInsets = { paddingStart: number; paddingEnd: number; gap: number };

/** The optical insets of a pill; pure, so a caller can feed any measured metrics. */
export function pillInsets({
  height,
  paddingX,
  start,
  end,
  fontSize,
  lineHeight,
  border = 0,
}: PillContent): PillInsets {
  const textSide = paddingX + (height / 2) * CORNER;
  const vertical = Math.max(0, (height - lineHeight) / 2);
  const side = (mark: number | undefined) =>
    Math.max(0, (mark === undefined ? textSide : (height - mark) / 2) - border);
  return {
    paddingStart: side(start),
    paddingEnd: side(end),
    gap: Math.max(vertical, paddingX - (lineHeight - fontSize * CAP_HEIGHT_RATIO) / 2),
  };
}

/**
 * {@link pillInsets} for a label set in the type token `text`, sized like
 * `HoronText` draws it: the provider's text scale times the OS font scale,
 * capped at {@link MAX_FONT_SCALE}.
 */
export function usePillInsets({
  text,
  ...content
}: Omit<PillContent, "fontSize" | "lineHeight"> & { text: TextStyleName }): PillInsets {
  const theme = useHoronTheme();
  const scale = Math.min(useWindowDimensions().fontScale, MAX_FONT_SCALE);
  const { fontSize, lineHeight } = theme.text(text);
  return pillInsets({ ...content, fontSize: fontSize * scale, lineHeight: lineHeight * scale });
}
