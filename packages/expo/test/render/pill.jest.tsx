import { expect, test } from "@jest/globals";

import { pillInsets } from "../../src/lib/pill";

test("an icon-led pill centres the icon on the round end and pads the text past the cut corner", () => {
  // The worked example the rule was given with: 16/24 text in a 40pt pill on a 16pt base, 24pt icon.
  const insets = pillInsets({ height: 40, paddingX: 16, start: 24, fontSize: 16, lineHeight: 24 });
  expect(insets.paddingStart).toBe(8);
  expect(insets.paddingEnd).toBeCloseTo(20.292, 3);
  expect(insets.gap).toBeCloseTo(9.656, 3);
});

test("a mark at the end swaps the sides, and a drawn border comes off both insets", () => {
  const insets = pillInsets({ height: 32, paddingX: 12, end: 14, fontSize: 14, lineHeight: 20, border: 1 });
  expect(insets.paddingStart).toBeCloseTo(14.434, 3);
  expect(insets.paddingEnd).toBe(8);
});

test("a text-only pill uses the text-side inset on both ends", () => {
  const insets = pillInsets({ height: 22, paddingX: 8, fontSize: 12, lineHeight: 16 });
  expect(insets.paddingStart).toBeCloseTo(10.361, 3);
  expect(insets.paddingEnd).toBeCloseTo(10.361, 3);
});

test("the gap never drops below the pill's vertical padding around the line", () => {
  // Small text in a 44pt touch pill: the 14pt above and below the line beats the cap-height rule.
  expect(pillInsets({ height: 44, paddingX: 12, start: 14, fontSize: 12, lineHeight: 16 }).gap).toBe(14);
});
