/** What sits between a parent's rounded edge and a child that shares its corner. */
export type InnerRadiusGap = {
  /** Border drawn inside the parent's edge; the outer radius starts at the outside edge, so it counts. @default 0 */
  border?: number;
  /** The child's own radius, which it returns to once the gap is twice the outer radius. @default outer / 2 */
  own?: number;
};

/**
 * Corner radius for a child inset by `inset` inside a box rounded by `outer`.
 *
 * Two rounded boxes look concentric when the inner radius is the outer one minus
 * everything between the two edges: the border and the padding. The child never goes
 * below half the outer radius, because past that the corners stop reading as a pair;
 * once the gap is wider than the outer radius it eases back to the child's own radius
 * and is fully there at twice the outer radius.
 */
export function innerRadius(outer: number, inset: number, { border = 0, own = outer / 2 }: InnerRadiusGap = {}): number {
  const gap = border + inset;
  const floor = outer / 2;
  if (gap <= outer) return Math.max(floor, outer - gap);
  if (gap >= outer * 2) return own;
  return floor + ((own - floor) * (gap - outer)) / outer;
}
