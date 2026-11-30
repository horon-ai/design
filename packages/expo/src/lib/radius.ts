/**
 * Corner radius for a child inset by `inset` inside a box rounded by `outer`.
 *
 * Two rounded boxes only look concentric when the inner radius is the outer one
 * minus the gap between them; at or below zero the child stays square.
 */
export function innerRadius(outer: number, inset: number): number {
  return Math.max(0, outer - inset);
}
