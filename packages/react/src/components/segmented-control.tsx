import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { type ReactNode, useRef } from "react";

import { cn } from "../lib/cn";
import type { ControlSize } from "../lib/size";
import { useActiveIndicator } from "../hooks/use-active-indicator";
import { useScrollEdges } from "../hooks/use-scroll-edges";
import { ScrollTrayArrows, scrollTrayFrameClass } from "../lib/scroll-tray";
import { LiquidGlass } from "./liquid-glass";

/** `tab` keeps Paper's page-tab rung beside the three control sizes. */
export type SegmentedControlSize = ControlSize | "tab";

/**
 * Track treatment of a segmented control.
 *
 * - `solid` — opaque surface track with a default border and a 10% ink selection.
 * - `glass` — regular glass; the selection is a thick glass pill over it.
 * - `inset` — 5% ink track, for use inside a routine card.
 * - `inset-faint` — 4% ink track, for the header filter row.
 * - `subtle` — `bg-subtle` page-tab tray whose selection is a plain surface pill.
 */
export type SegmentedControlSurface = "solid" | "glass" | "inset" | "inset-faint" | "subtle";

/**
 * Props for {@link SegmentedControl}. The control is single-choice: only one item value is selected.
 */
export type SegmentedControlProps = {
  /** Segments in display order; `value` is what `onValueChange` returns and `disabled` dims one segment. */
  items: {
    /** Value reported when this segment is chosen. */
    value: string;
    /** Text on the segment. */
    label: ReactNode;
    /** Disables only this segment; it cannot be selected or focused. */
    disabled?: boolean;
  }[];
  /** Selected value in controlled mode. */
  value?: string;
  /** Selected value at first render in uncontrolled mode. */
  defaultValue?: string;
  /** Fires with the chosen value when the selection changes. */
  onValueChange?: (value: string) => void;
  /**
   * `md`: Segmented control (62:379), 36px track, 30px segments, 16px padding.
   * `sm`: one rung down, a 32px track with 26px segments and 10px padding.
   * `lg`: Segmented filter (88:723), 44px track, 36px segments.
   * `tab`: Paper page tabs (Projects Active/Archived), 4px track padding and gap, 32px segments with 14px padding.
   * @default "md"
   */
  size?: SegmentedControlSize;
  /**
   * `solid` (default) is the opaque surface track with a default border and a 10% ink selection.
   * `glass` is regular glass. `inset` is the 5% ink track inside the routine card,
   * `inset-faint` the 4% ink track inside the header filter. `subtle` is the bg-subtle page-tab tray whose
   * selection is a plain white pill.
   * @default "solid"
   */
  surface?: SegmentedControlSurface;
  /**
   * Segments share the width equally instead of hugging their labels.
   * @default size === "md"
   */
  fill?: boolean;
  /** Accessible name of the toggle group. */
  "aria-label"?: string;
  /** Classes merged onto the track. */
  className?: string;
};

const trackClass: Record<SegmentedControlSize, string> = {
  sm: "p-[3px]",
  // The tray keeps its rung height on a fine pointer and hugs the grown segments on a coarse one;
  // a fixed 36px box would clip them at the `overflow-y-clip` edge.
  md: "h-9 pointer-coarse:h-auto p-[3px]",
  lg: "h-11 pointer-coarse:h-auto p-1",
  tab: "gap-1 p-1",
};

const segmentClass: Record<SegmentedControlSize, string> = {
  sm: "h-6.5 pointer-coarse:h-11 px-2.5 text-label-sm",
  md: "h-7.5 pointer-coarse:h-11 px-4 text-label-md",
  lg: "h-9 pointer-coarse:h-11 px-4 text-label-lg",
  tab: "h-8 pointer-coarse:h-11 px-3.5 text-label-md",
};

const surfaceClass: Record<SegmentedControlSurface, string> = {
  solid: "border border-border-default bg-bg-surface",
  glass: "overflow-clip bg-glass-regular",
  inset: "bg-overlay-ink-5",
  "inset-faint": "bg-overlay-ink-4",
  subtle: "bg-bg-subtle",
};

/**
 * Single-choice segmented control. The selection is one pill that slides to the
 * pressed segment. On the glass track it is a glass pill over the glass track,
 * thick fill and a 0 1 3 8% shadow, the iOS tab bar selection; dark mode keeps a
 * 10% fill. On the solid and inset tracks it is 10% ink. The pill is the same on
 * every rung, as in `Tabs`.
 *
 * The track scrolls horizontally when the segments do not fit, so a long label set never spills.
 * Pass `aria-label` because the track has no visible name of its own.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { SegmentedControl } from "@horon-ai/react";
 *
 * function Example() {
 *   const [view, setView] = useState("active");
 *   return (
 *     <SegmentedControl
 *       aria-label="Projects"
 *       value={view}
 *       onValueChange={setView}
 *       items={[
 *         { value: "active", label: "Active" },
 *         { value: "archived", label: "Archived" },
 *       ]}
 *     />
 *   );
 * }
 * ```
 */
export function SegmentedControl({
  items,
  value,
  defaultValue,
  onValueChange,
  size = "md",
  surface = "solid",
  fill = size === "md",
  className,
  ...props
}: SegmentedControlProps) {
  const track = useRef<HTMLDivElement>(null);
  const { rect, animate } = useActiveIndicator(track, "[data-pressed]");
  const edges = useScrollEdges(track);
  const control = (
    <ToggleGroup
      ref={track}
      value={value === undefined ? undefined : [value]}
      defaultValue={defaultValue === undefined ? undefined : [defaultValue]}
      onValueChange={(next) => {
        if (next[0] !== undefined) onValueChange?.(next[0]);
      }}
      className={cn(
        // Segments keep the padding their rung gives them; when the set is wider
        // than the container the track scrolls instead of spilling the pills.
        "scroll-tray relative flex w-full max-w-full min-w-0 items-center gap-0.5 rounded-full",
        trackClass[size],
        surfaceClass[surface],
        "overflow-x-auto overflow-y-clip",
        edges.start && "scroll-start",
        edges.end && "scroll-end",
        className,
      )}
      aria-label={props["aria-label"]}
    >
      {surface === "glass" && <LiquidGlass />}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute overflow-clip rounded-full",
          surface === "glass"
            ? "bg-glass-thick shadow-[0_1px_3px_rgba(0,0,0,0.08)] dark:bg-overlay-ink-10"
            : surface === "subtle"
              ? "bg-bg-default dark:bg-overlay-ink-10"
              : "bg-overlay-ink-10",
          animate && "motion-indicator",
        )}
        style={rect ? { ...rect, opacity: 1 } : { opacity: 0 }}
      >
        {surface === "glass" && <LiquidGlass />}
      </span>
      {items.map((item) => (
        <Toggle
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          className={cn(
            "relative flex min-w-0 cursor-pointer items-center justify-center rounded-full whitespace-nowrap text-text-secondary motion-colors",
            "hover:text-text-primary data-disabled:cursor-not-allowed data-disabled:opacity-40 data-pressed:text-text-primary",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-brand",
            segmentClass[size],
            // Filled segments share the track; hugging segments keep the padding their
            // rung gives them and let the track scroll when the set is wider than the row.
            fill ? "flex-1" : "shrink-0",
          )}
        >
          <span className="text-trim">{item.label}</span>
        </Toggle>
      ))}
    </ToggleGroup>
  );
  // Filled segments share the row and never overflow, so only a hugging set gets the arrows' frame.
  if (fill) return control;
  return (
    <div className={scrollTrayFrameClass}>
      {control}
      <ScrollTrayArrows tray={track} edges={edges} />
    </div>
  );
}
