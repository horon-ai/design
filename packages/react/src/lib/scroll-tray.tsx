import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { RefObject } from "react";

import type { ScrollEdges } from "../hooks/use-scroll-edges";
import { cn } from "./cn";

/**
 * The wrapper class a scroll tray sits in: it is the positioning box for the arrows and the
 * hover group that reveals them, and it adds no box of its own.
 */
export const scrollTrayFrameClass = "group/tray relative flex min-w-0 max-w-full";

const arrowClass = cn(
  "absolute top-1/2 z-10 hidden size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full",
  "border border-border-default bg-bg-surface text-text-secondary [&_svg]:size-3.5",
  // Mouse only: touch swipes the tray and keyboard focus scrolls the tab into view. The arrow
  // waits invisible and inert until the pointer is over the tray, so it never catches a stray click.
  "pointer-events-none opacity-0 motion-colors pointer-fine:flex",
  "group-hover/tray:pointer-events-auto group-hover/tray:opacity-100 hover:text-text-primary",
);

/**
 * The arrows of a horizontal scroll tray: one per edge that hides content, shown only while a
 * mouse is over the tray, since a hidden scrollbar leaves mouse users no other way to scroll.
 * Each press moves the tray by most of its width. The arrows are hidden from assistive
 * technology and take no tab stop: keyboard focus already scrolls a tab into view, clear of
 * the arrow through the tray's `scroll-padding`.
 */
export function ScrollTrayArrows({ tray, edges }: { tray: RefObject<HTMLElement | null>; edges: ScrollEdges }) {
  const scroll = (direction: -1 | 1) => {
    const element = tray.current;
    if (element === null) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({ left: direction * element.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <>
      {edges.start && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => scroll(-1)}
          className={cn(arrowClass, "left-1")}
        >
          <CaretLeft />
        </button>
      )}
      {edges.end && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => scroll(1)}
          className={cn(arrowClass, "right-1")}
        >
          <CaretRight />
        </button>
      )}
    </>
  );
}
