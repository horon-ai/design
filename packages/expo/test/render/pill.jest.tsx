import { expect, test } from "@jest/globals";

import { pillInsets } from "../../src/lib/pill";

test("an icon-led pill centres the icon on the round end and pads the text past the cut corner", () => {
  // The worked example the rule was given with: a 40pt pill on a 16pt base, 24pt icon.
  const insets = pillInsets({ height: 40, paddingX: 16, start: 24 });
  expect(insets.paddingStart).toBe(8);
  expect(insets.paddingEnd).toBeCloseTo(20.292, 3);
});

test("a mark at the end swaps the sides, and a drawn border comes off both insets", () => {
  const insets = pillInsets({ height: 32, paddingX: 12, end: 14, border: 1 });
  expect(insets.paddingStart).toBeCloseTo(14.434, 3);
  expect(insets.paddingEnd).toBe(8);
});

test("a text-only pill uses the text-side inset on both ends", () => {
  const insets = pillInsets({ height: 22, paddingX: 8 });
  expect(insets.paddingStart).toBeCloseTo(10.361, 3);
  expect(insets.paddingEnd).toBeCloseTo(10.361, 3);
});
