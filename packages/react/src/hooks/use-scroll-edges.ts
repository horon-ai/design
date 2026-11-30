import { type RefObject, useEffect, useState } from "react";

/** Which ends of a horizontal tray hide content past the visible area. */
export type ScrollEdges = {
  /** Content is hidden to the left (inline start). */
  start: boolean;
  /** Content is hidden to the right (inline end). */
  end: boolean;
};

/**
 * Reports whether a horizontally scrolling element has content beyond either end,
 * so a tray can fade the edge that hides something and show no fade when it fits.
 *
 * Reads the element on mount and after every scroll or resize. The `scroll-tray`
 * utility in `globals.css` turns the flags into an edge mask and keeps
 * `scroll-padding` clear of it for keyboard focus.
 *
 * @param ref - Ref to the element that owns `overflow-x: auto`.
 * @returns The two edge flags; both false when the content fits.
 *
 * @example
 * ```tsx
 * const track = useRef<HTMLDivElement>(null);
 * const edges = useScrollEdges(track);
 * <div
 *   ref={track}
 *   className={cn("scroll-tray overflow-x-auto", edges.start && "scroll-start", edges.end && "scroll-end")}
 * />
 * ```
 */
export function useScrollEdges(ref: RefObject<HTMLElement | null>): ScrollEdges {
  const [edges, setEdges] = useState<ScrollEdges>({ start: false, end: false });

  useEffect(() => {
    const element = ref.current;
    if (element === null) return undefined;

    const update = () => {
      const remaining = element.scrollWidth - element.clientWidth;
      const start = element.scrollLeft > 1;
      const end = element.scrollLeft < remaining - 1;
      setEdges((previous) =>
        previous.start === start && previous.end === end ? previous : { start, end },
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [ref]);

  return edges;
}
