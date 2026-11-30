import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { type ComponentProps, createContext, type ReactNode, useContext, useRef } from "react";

import { cn } from "../lib/cn";
import { useScrollEdges } from "../hooks/use-scroll-edges";
import { ScrollTrayArrows, scrollTrayFrameClass } from "../lib/scroll-tray";
import type { ControlSize } from "../lib/size";
import { LiquidGlass } from "./liquid-glass";

/** Tab rungs, shared with `ControlSize`: `sm` 26px, `md` 30px and `lg` 36px tab height. */
export type TabsSize = ControlSize;

/** `Tabs` owns the size; every `TabsTab` inside reads it so one list stays on one rung. */
const TabsSizeContext = createContext<ControlSize>("md");

/**
 * Shape of a tab list: `pill` is the tray of rounded pill tabs, `underline` is a bare
 * text row with a 2px bar that slides under the active tab.
 */
export type TabsListVariant = "pill" | "underline";

/** `TabsList` owns the variant; its `TabsTab`s read it to drop the pill shape on the underline list. */
const TabsVariantContext = createContext<TabsListVariant>("pill");

/** Drops the native `className` slot and re-adds it as optional, so every part takes extra classes. */
type WithClass<T> = Omit<T, "className"> & {
  /** Extra classes appended after the part's own classes, so conflicting utilities win. */
  className?: string;
};

/**
 * The root of a tab set (Figma `Tabs` example 62:353): it stacks the list and panels in a
 * 16px-gap column, caps at its container, and provides the size rung every `TabsTab` inside
 * reads. It is controlled or uncontrolled like Base UI's tabs (`value`/`defaultValue` plus
 * `onValueChange`), and panels are matched to tabs by `value`.
 *
 * @example
 * ```tsx
 * import { Tabs, TabsList, TabsPanel, TabsTab } from "@horon-ai/react";
 *
 * function SettingsTabs() {
 *   return (
 *     <Tabs defaultValue="general">
 *       <TabsList variant="underline">
 *         <TabsTab value="general">General</TabsTab>
 *         <TabsTab value="billing" count={3}>
 *           Billing
 *         </TabsTab>
 *       </TabsList>
 *       <TabsPanel value="general">General settings</TabsPanel>
 *       <TabsPanel value="billing">Three open invoices</TabsPanel>
 *     </Tabs>
 *   );
 * }
 * ```
 */
export function Tabs({
  size = "md",
  className,
  ...props
}: WithClass<ComponentProps<typeof BaseTabs.Root>> & {
  /** Rung for this tab set: tab heights of 26px (`sm`), 30px (`md`) or 36px (`lg`). @default "md" */
  size?: TabsSize;
}) {
  return (
    <TabsSizeContext.Provider value={size}>
      <BaseTabs.Root className={cn("flex max-w-full min-w-0 flex-col gap-4", className)} {...props} />
    </TabsSizeContext.Provider>
  );
}

/** Track padding per rung, the same as `SegmentedControl` so the two pill trays line up. */
const listClass: Record<TabsSize, string> = {
  sm: "p-[3px]",
  md: "p-[3px]",
  lg: "p-1",
};

/**
 * Figma `Tabs example` (62:353): a pill tray, solid or regular glass, with the same rungs as
 * `SegmentedControl` (3/3/4px padding, 2px between tabs). The selection is one indicator that
 * slides to the active tab (Base UI `Tabs.Indicator` positions it): 10% ink on solid, the thick
 * glass pill with a soft shadow on glass, as on the segmented control.
 *
 * `variant="underline"` is the document variant: no tray, a full-width 1px default border under
 * the tabs, and a 2px primary bar that slides under the active tab. `surface` does not apply to it.
 *
 * Part of {@link Tabs}; it also provides the variant every `TabsTab` inside reads.
 */
export function TabsList({
  variant = "pill",
  surface = "solid",
  className,
  children,
  ...props
}: WithClass<ComponentProps<typeof BaseTabs.List>> & {
  /** `pill` (default) is the tray of pill tabs; `underline` is a text row with a sliding underline. @default "pill" */
  variant?: TabsListVariant;
  /** `solid` (default) is an opaque surface tray with a default border; `glass` is the regular glass tray. @default "solid" */
  surface?: "solid" | "glass";
}) {
  const size = useContext(TabsSizeContext);
  const list = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(list);
  const edgeClass = cn(edges.start && "scroll-start", edges.end && "scroll-end");
  if (variant === "underline") {
    return (
      <TabsVariantContext.Provider value="underline">
        <div className={cn(scrollTrayFrameClass, "w-full")}>
          <BaseTabs.List
            ref={list}
            className={cn(
              "scroll-tray relative flex w-full items-center gap-6 overflow-x-auto overflow-y-clip border-b border-border-default",
              edgeClass,
              className,
            )}
            {...props}
          >
            <BaseTabs.Indicator className="absolute -bottom-px left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-text-primary motion-indicator" />
            {children}
          </BaseTabs.List>
          <ScrollTrayArrows tray={list} edges={edges} />
        </div>
      </TabsVariantContext.Provider>
    );
  }
  return (
    // The frame hugs the tray like the tray hugs its tabs, so a centred list stays centred.
    <div className={cn(scrollTrayFrameClass, "w-fit")}>
      <BaseTabs.List
        ref={list}
        className={cn(
          // The tray hugs its tabs and caps at the container; tabs keep their label
          // padding and type, so an over-wide set scrolls rather than squeezing.
          "scroll-tray relative flex w-full max-w-fit min-w-0 items-center gap-0.5 overflow-x-auto overflow-y-clip rounded-full",
          listClass[size],
          surface === "glass" ? "bg-glass-regular" : "border border-border-default bg-bg-surface",
          edgeClass,
          className,
        )}
        {...props}
      >
        {surface === "glass" && <LiquidGlass />}
        <BaseTabs.Indicator
          className={cn(
            "absolute top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) overflow-clip rounded-full motion-indicator",
            surface === "glass"
              ? "bg-glass-thick shadow-[0_1px_3px_rgba(0,0,0,0.08)] dark:bg-overlay-ink-10"
              : "bg-overlay-ink-10",
          )}
        >
          {surface === "glass" && <LiquidGlass />}
        </BaseTabs.Indicator>
        {children}
      </BaseTabs.List>
      <ScrollTrayArrows tray={list} edges={edges} />
    </div>
  );
}

/**
 * One tab per rung: the `SegmentedControl` segment heights and padding (26/30/36px, 10/16/16px).
 * On a coarse pointer every rung grows to the 44px touch floor. The pill tray scrolls with
 * `overflow-y-clip`, so a widened pseudo-element would be cut off at its edge and the height has to
 * be real; the tray has no fixed height, so it grows with the tabs.
 */
const tabClass: Record<TabsSize, string> = {
  sm: "h-6.5 pointer-coarse:h-11 gap-1 px-2.5 text-label-sm [&_svg]:size-3.5",
  md: "h-7.5 pointer-coarse:h-11 gap-1.5 px-4 text-label-md [&_svg]:size-4",
  lg: "h-9 pointer-coarse:h-11 gap-2 px-4 text-label-lg [&_svg]:size-5",
};

const countClass: Record<TabsSize, string> = {
  sm: "h-4.5 px-1.5",
  md: "h-5 px-1.5",
  lg: "h-6 px-2",
};

/**
 * Figma `Tabs` (62:335): a pill tab; the list's indicator draws the selection under the active tab.
 *
 * Part of {@link Tabs}. The tab takes its height, text and icon size from the surrounding
 * `Tabs`; on an underline list it drops the pill radius and side padding. Base UI marks it
 * `role="tab"` with `aria-selected`, and hover or the active state moves the label to the
 * primary text color.
 */
export function TabsTab({
  className,
  icon,
  count,
  children,
  ...props
}: WithClass<ComponentProps<typeof BaseTabs.Tab>> & {
  /** Leading icon, 14px (sm), 16px (md) or 20px (lg) (Settings `Tabs with count`). */
  icon?: ReactNode;
  /** Count pill after the label; turns solid on the active tab. */
  count?: number;
}) {
  const size = useContext(TabsSizeContext);
  const underline = useContext(TabsVariantContext) === "underline";
  return (
    <BaseTabs.Tab
      className={cn(
        "group/tab relative inline-flex cursor-pointer items-center justify-center whitespace-nowrap text-text-secondary",
        underline ? "rounded-xs" : "rounded-full",
        tabClass[size],
        // The underline row keeps each rung's height and type but drops the pill's side padding.
        underline && "px-0",
        "motion-colors hover:text-text-primary data-active:text-text-primary",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-brand data-disabled:cursor-not-allowed data-disabled:opacity-40",
        className,
      )}
      {...props}
    >
      {icon}
      <span className="text-trim">{children}</span>
      {count !== undefined && (
        <span
          className={cn(
            "inline-flex items-center rounded-full bg-overlay-ink-6 text-label-sm text-text-secondary motion-colors group-data-active/tab:bg-interactive-primary group-data-active/tab:text-interactive-on-primary",
            countClass[size],
          )}
        >
          <span className="text-trim">{count}</span>
        </span>
      )}
    </BaseTabs.Tab>
  );
}

/**
 * The content region of one tab, rendered by Base UI with `role="tabpanel"` and matched to a
 * `TabsTab` by `value`. The outline is suppressed, and a panel swap slides the content in 4px
 * over the shared 200ms swap move; a change in content height is not animated.
 *
 * Part of {@link Tabs}.
 */
export function TabsPanel({ className, ...props }: WithClass<ComponentProps<typeof BaseTabs.Panel>>) {
  return <BaseTabs.Panel className={cn("animate-swap-move outline-none", className)} {...props} />;
}
