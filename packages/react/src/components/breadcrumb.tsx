import { CaretDown, CaretRight } from "@phosphor-icons/react";
import {
  Children,
  Fragment,
  isValidElement,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";

import { useScrollEdges } from "../hooks/use-scroll-edges";
import { cn } from "../lib/cn";
import { LiquidGlass } from "./liquid-glass";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "./menu";

/** Tray material behind a {@link Breadcrumb} trail: `glass` is the regular glass tray, `solid` the opaque one. */
export type BreadcrumbSurface = "glass" | "solid";

/** Props of {@link Breadcrumb}. */
export type BreadcrumbProps = Omit<ComponentProps<"nav">, "className"> & {
  /** `glass` wraps the crumbs in a regular-glass tray, `solid` in an opaque tray. Omitted keeps them bare. */
  surface?: BreadcrumbSurface;
  /** What sits between crumbs: a node, a string such as `/`, or the default caret. */
  separator?: ReactNode;
  /** Extra classes merged onto the navigation element. */
  className?: string;
};

/**
 * Figma `Breadcrumb` (110:948): crumbs 6px apart with 14px carets; the last crumb is the current page.
 *
 * Renders a `<nav aria-label>` (default `"Breadcrumb"`) holding an ordered list, and inserts an
 * `aria-hidden` separator between entries: a caret by default, or the `separator` node. The tray is a
 * grid box so it can shrink below its trail's min-content. When the trail is short of room, the
 * middle crumbs end in an ellipsis first and the first and current crumbs last, so no label is cut
 * without one; hovering a cut label shows it in full.
 *
 * @example
 * ```tsx
 * import { Breadcrumb, BreadcrumbItem } from "@horon-ai/react";
 *
 * function Example() {
 *   return (
 *     <Breadcrumb surface="solid">
 *       <BreadcrumbItem href="/" tile="H">Home</BreadcrumbItem>
 *       <BreadcrumbItem href="/projects">Projects</BreadcrumbItem>
 *       <BreadcrumbItem current>Horon</BreadcrumbItem>
 *     </Breadcrumb>
 *   );
 * }
 * ```
 */
export function Breadcrumb({
  surface,
  separator,
  className,
  children,
  "aria-label": ariaLabel = "Breadcrumb",
  ...props
}: BreadcrumbProps) {
  const trail = useRef<HTMLOListElement>(null);
  const edges = useScrollEdges(trail);
  // A trail too long even at its ellipses starts scrolled to its end, so the current crumb shows.
  useLayoutEffect(() => {
    const element = trail.current;
    if (element !== null) element.scrollLeft = element.scrollWidth;
  }, []);
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        // A flex item cannot shrink below its trail's min-content width, so the tray
        // would keep its 369px min-content and push the page wide. As a grid box the
        // tray takes the available width below `sm` and hugs the crumbs from `sm` up.
        "grid w-full min-w-0 sm:w-fit sm:max-w-fit",
        surface === "glass" && "relative overflow-clip rounded-xl bg-glass-regular px-4 py-3.5",
        surface === "solid" && "relative rounded-xl border border-border-default bg-bg-surface px-4 py-3.5",
        className,
      )}
      {...props}
    >
      {surface === "glass" && <LiquidGlass />}
      {/* The list still scrolls as a last resort, once every label is down to its ellipsis; it then
       * fades the edge that hides crumbs, like the other scroll trays. */}
      <ol
        ref={trail}
        className={cn(
          "scroll-tray relative flex min-w-0 items-center gap-1.5 overflow-x-auto overflow-y-clip",
          edges.start && "scroll-start",
          edges.end && "scroll-end",
        )}
      >
        {Children.map(children, (item, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <li aria-hidden className="flex shrink-0 items-center text-text-secondary">
                {separator ?? <CaretRight className="size-3.5 shrink-0" />}
              </li>
            )}
            {/* Short of room, the middle crumbs end in an ellipsis first; only then do the first and
             * the current crumb, so no label is ever cut without one. */}
            <li
              className={cn(
                // Every crumb keeps room for its padding and an ellipsis; the current crumb keeps up to
                // half the trail, so in a box too narrow for the whole trail it still reads.
                "flex min-w-8",
                isCurrent(item) && "min-w-[min(50%,max-content)]",
                // The middle crumbs shrink ten thousand times faster, so the first and current crumbs stay
                // whole until the middle ones are down to their ellipsis, then give way too. (A factor
                // below 1 on the last crumbs would leave part of the overflow unshrunk.)
                index === 0 || isCurrent(item) ? "shrink" : "shrink-[10000]",
              )}
            >
              {item}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

/** Whether a trail child is the current crumb. */
function isCurrent(item: ReactNode): boolean {
  return isValidElement<{ current?: boolean }>(item) && item.props.current === true;
}

/** Shows a cut label in full on hover: the native title appears only while the ellipsis hides text. */
function revealCutLabel(event: PointerEvent<HTMLElement>) {
  const label = event.currentTarget.querySelector<HTMLElement>("[data-slot=label]");
  if (label === null) return;
  event.currentTarget.title = label.scrollWidth > label.clientWidth ? (label.textContent ?? "") : "";
}

/** Props of {@link BreadcrumbItem}. */
export type BreadcrumbItemProps = Omit<ComponentProps<"a">, "className"> & {
  /** Marks the current page: primary text and `aria-current`. */
  current?: boolean;
  /** Leading 20px ink tile, such as the workspace initial. */
  tile?: ReactNode;
  /**
   * Caps a long label at 10rem with an ellipsis even when the trail has room. Every crumb already
   * ends in an ellipsis once the trail is short of room, and hovering a cut label shows it in full.
   */
  truncate?: boolean;
  /** Extra classes merged onto the crumb element. */
  className?: string;
};

/**
 * One crumb of {@link Breadcrumb}: an anchor when `href` is set and the crumb is not current,
 * otherwise a `<span>`. The current crumb renders primary text with `aria-current="page"`.
 */
export function BreadcrumbItem({ current, tile, truncate, href, className, children, ...props }: BreadcrumbItemProps) {
  const Element = href && !current ? "a" : "span";
  return (
    <Element
      href={Element === "a" ? href : undefined}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex items-center gap-1.5 rounded-sm py-1 pr-1.5 pl-1.5 text-label-md whitespace-nowrap no-underline motion-colors",
        Element === "a" && "pointer-coarse:min-h-11",
        current ? "text-text-primary" : "text-text-secondary",
        Element === "a" && "hover:text-text-primary focus-visible:outline-2 focus-visible:outline-text-brand",
        "min-w-0",
        className,
      )}
      onPointerEnter={revealCutLabel}
      {...props}
    >
      {tile && (
        <span className="flex size-5 shrink-0 items-center justify-center rounded-xs bg-interactive-primary text-label-sm text-text-inverse">
          {tile}
        </span>
      )}
      {children !== undefined && (
        <span data-slot="label" className={cn("min-w-0 truncate", truncate && "max-w-40")}>
          {children}
        </span>
      )}
    </Element>
  );
}

/** One option of a {@link BreadcrumbSelect}. */
export type BreadcrumbSelectItem = {
  /** Stable value reported through `onSelect`. */
  value: string;
  /** Visible label in the menu. */
  label: ReactNode;
  /** Destination; picking the option follows it. */
  href?: string;
};

/** Props of {@link BreadcrumbSelect}. */
export type BreadcrumbSelectProps = {
  /** Accessible name of the trigger, because its visible text is the current value. */
  label: string;
  /** Current value shown as the crumb. */
  children: ReactNode;
  /** Options in the menu. */
  items: BreadcrumbSelectItem[];
  /** Runs with the picked value; an option with `href` also navigates. */
  onSelect?: (value: string) => void;
  /** Extra classes merged onto the trigger. */
  className?: string;
};

/**
 * A crumb that switches the segment it names: the current value is the trigger,
 * and a solid menu lists the other options. Use it for a path segment the reader
 * can change in place, such as the project or the component group.
 */
export function BreadcrumbSelect({ label, children, items, onSelect, className }: BreadcrumbSelectProps) {
  return (
    <Menu>
      <MenuTrigger
        aria-label={label}
        onPointerEnter={revealCutLabel}
        className={cn(
          "flex min-w-0 items-center gap-1.5 rounded-sm py-1 pr-1.5 pl-1.5 text-label-md whitespace-nowrap text-text-secondary no-underline motion-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-text-brand pointer-coarse:min-h-11",
          className,
        )}
      >
        <span data-slot="label" className="max-w-40 min-w-0 truncate">
          {children}
        </span>
        <CaretDown aria-hidden className="size-3 shrink-0" />
      </MenuTrigger>
      <MenuContent surface="solid" className="w-56">
        {items.map((item) => (
          <MenuItem
            key={item.value}
            onClick={() => onSelect?.(item.value)}
            render={item.href === undefined ? undefined : <a href={item.href} />}
          >
            {item.label}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
