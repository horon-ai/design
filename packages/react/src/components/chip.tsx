import { Toggle } from "@base-ui/react/toggle";
import { Check } from "@phosphor-icons/react";
import { Children, type ComponentProps, useState } from "react";

import { cn } from "../lib/cn";
import type { ControlSize } from "../lib/size";

/** Height and label rung of {@link Chip}; identical to {@link ControlSize} (`sm` 28px, `md` 32px, `lg` 36px). */
export type ChipSize = ControlSize;

/** Props of {@link Chip}. */
export type ChipProps = Omit<ComponentProps<typeof Toggle>, "className"> & {
  /**
   * `md` is the 32px Figma Chip; `sm` is 28px and `lg` 36px.
   * @default "md"
   */
  size?: ChipSize;
  /** Extra classes merged onto the toggle button. */
  className?: string;
};

const sizeClass: Record<ChipSize, string> = {
  sm: "h-7 text-label-sm [--pill-h:1.75rem] [--pill-px:0.625rem] [--pill-mark:0.75rem] pill-x",
  md: "h-8 text-label-md [--pill-h:2rem] [--pill-px:0.75rem] [--pill-mark:0.875rem] pill-x",
  lg: "h-9 text-label-lg [--pill-h:2.25rem] [--pill-px:0.875rem] [--pill-mark:1rem] pill-x",
};

/** The slot is 0px wide until pressed, then opens to icon + the label gap (6 / 8 / 10px). */
const checkSlotClass: Record<ChipSize, string> = {
  sm: "group-data-pressed:w-[1.125rem]",
  md: "group-data-pressed:w-[1.375rem]",
  lg: "group-data-pressed:w-[1.625rem]",
};

const checkIconClass: Record<ChipSize, string> = {
  sm: "size-3",
  md: "size-3.5",
  lg: "size-4",
};

/**
 * Figma `Chip` (61:302): a 32px solid toggle, no glass; selected shows a check, the brand border and brand text.
 *
 * A Base UI toggle: `pressed` makes it controlled, otherwise it keeps its own state and reports through
 * `onPressedChange`. The check is in a `0`-width slot that opens on press, so an unselected chip never
 * reserves the icon space; the slot only animates after the first toggle, so a chip that mounts pressed
 * does not flash it. An element child is laid out in a row at the label gap.
 *
 * @example
 * ```tsx
 * import { Chip } from "@horon-ai/react";
 *
 * function Example() {
 *   return (
 *     <div className="flex flex-wrap gap-2">
 *       <Chip defaultPressed>Documents</Chip>
 *       <Chip>Images</Chip>
 *     </div>
 *   );
 * }
 * ```
 */
export function Chip({ size = "md", className, children, onPressedChange, ...props }: ChipProps) {
  // The exit animation only plays after the first toggle, so a chip that mounts unpressed never flashes the check.
  const [toggled, setToggled] = useState(false);
  // Preflight makes every `svg` a block box, so an icon passed as a child would stack above the
  // label and clip. Element children get a row at the label gap; text keeps the plain span.
  const hasElementChild = Children.toArray(children).some(
    (child) => typeof child !== "string" && typeof child !== "number",
  );
  return (
    <Toggle
      className={cn(
        "group relative inline-flex shrink-0 motion-press cursor-pointer items-center justify-center rounded-full border whitespace-nowrap",
        // Text-bearing, so on a coarse pointer the pill itself grows to the touch floor rather than
        // hiding the reach in a pseudo-element a measurement cannot see.
        "pointer-coarse:h-11 pointer-coarse:[--pill-h:2.75rem] [--pill-border:1px]",
        sizeClass[size],
        // Pressed, the check opens at the start end, so that end switches to the mark inset.
        "data-pressed:pill-mark-s",
        "border-border-default bg-bg-surface text-text-primary hover:not-data-disabled:bg-bg-subtle",
        "data-pressed:border-border-brand data-pressed:text-text-brand",
        "data-disabled:cursor-not-allowed data-disabled:opacity-40",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-brand",
        className,
      )}
      onPressedChange={(pressed, eventDetails) => {
        setToggled(true);
        onPressedChange?.(pressed, eventDetails);
      }}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "relative flex w-0 shrink-0 overflow-hidden transition-[width] duration-150 ease-out",
          checkSlotClass[size],
        )}
      >
        <Check
          className={cn(
            "opacity-0 group-data-pressed:opacity-100",
            toggled && "animate-pop-out group-data-pressed:animate-pop-in",
            checkIconClass[size],
          )}
        />
      </span>
      <span className={cn("relative text-trim", hasElementChild && "inline-flex items-center gap-1.5")}>
        {children}
      </span>
    </Toggle>
  );
}
