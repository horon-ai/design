import { CaretDown, CaretRight } from "@phosphor-icons/react";
import { Children, Fragment, isValidElement, type ComponentProps, type PointerEvent, type ReactNode } from "react";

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
 * grid box so it can shrink below its trail's min-content; an over-wide trail scrolls inside it rather
 * than truncating labels, unless a crumb sets `truncate`.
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
      {/* Crumbs are navigation targets: an over-wide trail scrolls inside the tray
       * instead of truncating a label the reader may need to tap. */}
      <ol className="relative flex min-w-0 items-center gap-1.5 overflow-x-auto">
        {Children.map(children, (item, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <li aria-hidden className="flex shrink-0 items-center text-text-secondary">
                {separator ?? <CaretRight className="size-3.5 shrink-0" />}
              </li>
            )}
            {/* A truncating crumb's item may shrink, so it gives way before the trail has to scroll. */}
            <li className={cn("flex", truncates(item) && "min-w-0")}>{item}</li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

/** Whether a trail child is a crumb that set `truncate`. */
function truncates(item: ReactNode): boolean {
  return isValidElement<{ truncate?: boolean }>(item) && item.props.truncate === true;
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
   * Ends a long label with an ellipsis instead of scrolling the tray: it caps at 10rem and, when
   * the trail is short of room, shrinks further before the trail scrolls. Hovering a cut label
   * shows it in full.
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
        truncate && "min-w-0",
        className,
      )}
      onPointerEnter={truncate ? revealCutLabel : undefined}
      {...props}
    >
      {tile && (
        <span className="flex size-5 shrink-0 items-center justify-center rounded-xs bg-interactive-primary text-label-sm text-text-inverse">
          {tile}
        </span>
      )}
      {children !== undefined && (
        <span data-slot="label" className={cn("min-w-0", truncate && "max-w-40 truncate")}>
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
        className={cn(
          "flex items-center gap-1.5 rounded-sm py-1 pr-1.5 pl-1.5 text-label-md whitespace-nowrap text-text-secondary no-underline motion-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-text-brand pointer-coarse:min-h-11",
          className,
        )}
      >
        <span className="max-w-40 min-w-0 truncate">{children}</span>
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
