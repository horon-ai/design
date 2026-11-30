import { Collapsible } from "@base-ui/react/collapsible";
import { CaretDown, CaretLeft, CaretRight, CaretUpDown, DotsThree, PlusCircle } from "@phosphor-icons/react";
import {
  Children,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "../lib/cn";
import { COARSE_QUERY } from "../hooks/use-device";
import { useMediaQuery } from "../hooks/use-media-query";
import { LiquidGlass } from "./liquid-glass";

/** A `div` prop set with an optional `className`, used by the parts that render a plain `div`. */
type DivProps = Omit<ComponentProps<"div">, "className"> & {
  /** Classes merged onto the element. */
  className?: string;
};
/** A `button` prop set with an optional `className`, used by the parts that render a `button`. */
type ButtonProps = Omit<ComponentProps<"button">, "className"> & {
  /** Classes merged onto the button. */
  className?: string;
};

/**
 * Props for {@link Sidebar}. Other `nav` props (`aria-label`, `id`, handlers) land on the column.
 */
export type SidebarProps = Omit<ComponentProps<"nav">, "className"> & {
  /** Classes merged onto the column. */
  className?: string;
  /**
   * `glass` (default) is the thick-glass column. `photo` is the Paper app sidebar: the Horon photo
   * on #EEF3F8 under a 55% white veil, with the thick glass kept for dark mode. `plain` paints no
   * fill or glass, so the column takes the color of the layout behind it, divided by a 1px border.
   * @default "glass"
   */
  surface?: "glass" | "photo" | "plain";
  /**
   * Drag the right edge to change the width, from the `md` breakpoint (768px) up.
   * Below `md` the handle is hidden and the sidebar keeps its fixed 280px width.
   * @default false
   */
  resizable?: boolean;
  /**
   * Starting width in px when `resizable`. Double-clicking the handle returns to it.
   * @default 280
   */
  defaultWidth?: number;
  /**
   * Narrowest width in px the handle can drag to.
   * @default 240
   */
  minWidth?: number;
  /**
   * Widest width in px the handle can drag to.
   * @default 400
   */
  maxWidth?: number;
  /** Called with the clamped width as it changes, during a drag too. */
  onWidthChange?: (width: number) => void;
  /**
   * Accessible name of the resize handle.
   * @default "Resize sidebar"
   */
  resizeLabel?: string;
};

const RESIZE_STEP = 16;

function clamp(value: number, min: number, max: number): number {
  return Math.round(Math.min(max, Math.max(min, value)));
}

/**
 * Figma `Sidebar` (88:848): a 280px thick-glass column with a 1px right border, 16/12/12px padding.
 * With `resizable`, an 8px handle on the right edge drags the width between `minWidth` and `maxWidth`.
 *
 * Width is uncontrolled: the column keeps its own state, starts at `defaultWidth` and reports every
 * clamped change through `onWidthChange`. The handle is keyboard operable (arrow keys step 16px,
 * Home/End jump to the limits) and sits behind `md`; the column never grows past a narrower parent.
 *
 * @example
 * ```tsx
 * import { Sidebar, SidebarGroup, SidebarHeader, SidebarItem } from "@horon-ai/react";
 *
 * function Example() {
 *   return (
 *     <Sidebar resizable onWidthChange={(width) => console.log(width)}>
 *       <SidebarHeader initial="H" name="Horon" onCollapse={() => {}} />
 *       <SidebarGroup label="Workspace">
 *         <SidebarItem current>Home</SidebarItem>
 *         <SidebarItem count={3}>Inbox</SidebarItem>
 *       </SidebarGroup>
 *     </Sidebar>
 *   );
 * }
 * ```
 */
export function Sidebar({
  className,
  style,
  children,
  surface = "glass",
  resizable = false,
  defaultWidth = 280,
  minWidth = 240,
  maxWidth = 400,
  onWidthChange,
  resizeLabel = "Resize sidebar",
  ...props
}: SidebarProps) {
  const [width, setWidth] = useState(() => clamp(defaultWidth, minWidth, maxWidth));
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    /** Pointer x (px, client coordinate) where the drag started. */
    x: number;
    /** Column width (px) at the moment the drag started, so every move applies to a fixed base. */
    width: number;
  } | null>(null);

  const resize = (next: number) => {
    const clamped = clamp(next, minWidth, maxWidth);
    if (clamped === width) return;
    setWidth(clamped);
    onWidthChange?.(clamped);
  };

  // Keep the col-resize cursor and stop text selection while the pointer is off the handle mid-drag.
  useEffect(() => {
    if (!dragging) return undefined;
    const root = document.documentElement.style;
    const previous = { cursor: root.cursor, userSelect: root.userSelect };
    root.cursor = "col-resize";
    root.userSelect = "none";
    return () => {
      root.cursor = previous.cursor;
      root.userSelect = previous.userSelect;
    };
  }, [dragging]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, width };
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    resize(drag.current.width + event.clientX - drag.current.x);
  };

  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = {
      ArrowLeft: width - RESIZE_STEP,
      ArrowRight: width + RESIZE_STEP,
      Home: minWidth,
      End: maxWidth,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    resize(next);
  };

  return (
    <nav
      className={cn(
        // The column keeps its 280px design width where there is room; a definite-width
        // parent below that caps it, so it never runs past the container.
        "relative flex w-70 max-w-full min-w-0 flex-col items-stretch gap-0.5 overflow-clip px-3 pt-4 pb-3",
        resizable && "transition-[width] duration-200 ease-out-quint data-resizing:transition-none",
        surface === "glass" && "bg-glass-thick",
        surface === "photo" && "bg-sidebar-photo dark:bg-glass-thick dark:bg-none",
        surface === "plain" && "border-r border-border-default",
        resizable && "md:w-(--sidebar-width)",
        className,
      )}
      style={resizable ? ({ ...style, "--sidebar-width": `${width}px` } as CSSProperties) : style}
      data-resizing={(resizable && dragging) || undefined}
      {...props}
    >
      {surface === "glass" && <LiquidGlass />}
      {children}
      {resizable && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={resizeLabel}
          aria-valuenow={width}
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          tabIndex={0}
          data-dragging={dragging || undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onKeyDown={onKeyDown}
          onDoubleClick={() => resize(defaultWidth)}
          className="group/resize absolute inset-y-0 right-0 z-10 hidden w-2 cursor-col-resize touch-none outline-none md:block"
        >
          <span
            aria-hidden
            className="absolute inset-y-0 right-0 w-0.5 transition-colors duration-150 group-hover/resize:bg-overlay-ink-16 group-focus-visible/resize:bg-text-brand group-data-dragging/resize:bg-text-brand"
          />
        </div>
      )}
    </nav>
  );
}

/**
 * Props for {@link SidebarHeader}. Renders the workspace switch and an optional collapse button in
 * one 36px row.
 */
export type SidebarHeaderProps = {
  /** Workspace initial shown on the 28px ink tile. */
  initial: ReactNode;
  /** Workspace name next to the tile; truncated when the column is narrow. */
  name: ReactNode;
  /** Props for the workspace switch button, such as a `MenuTrigger` render target. */
  switchProps?: ButtonProps;
  /** Replaces the default switch, such as a `WorkspaceMenu` whose trigger is a `SidebarWorkspaceSwitch`. */
  switchSlot?: ReactNode;
  /** Shows the collapse button when set; it receives the click and the caller hides the column. */
  onCollapse?: () => void;
  /**
   * Accessible name of the collapse button.
   * @default "Collapse sidebar"
   */
  collapseLabel?: string;
  /** Classes merged onto the header row. */
  className?: string;
};

/**
 * Props for {@link SidebarWorkspaceSwitch}: every button prop except `name`, which is the visible
 * workspace label instead.
 */
export type SidebarWorkspaceSwitchProps = Omit<ButtonProps, "name"> & {
  /** Workspace initial on the 28px ink tile. */
  initial: ReactNode;
  /** Workspace name, truncated in the row. */
  name: ReactNode;
};

/**
 * The workspace switch button: 28px ink tile, name and up-down caret. Highlights while its menu is open.
 *
 * Part of {@link Sidebar}.
 */
export function SidebarWorkspaceSwitch({ initial, name, className, ...props }: SidebarWorkspaceSwitchProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-9 pointer-coarse:h-11 min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-md pr-1 pl-2 text-left motion-colors hover:bg-overlay-ink-6 data-popup-open:bg-overlay-ink-6",
        "focus-visible:outline-2 focus-visible:outline-text-brand",
        className,
      )}
      {...props}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-interactive-primary text-label-md text-text-inverse">
        {initial}
      </span>
      <span className="min-w-0 flex-1 truncate text-label-lg text-text-primary">{name}</span>
      <CaretUpDown aria-hidden className="size-3.5 shrink-0 text-text-secondary" />
    </button>
  );
}

/**
 * Header: workspace switch (tile, name, up-down caret) and an optional 28px collapse button. 10px gap below.
 *
 * Part of {@link Sidebar}. Pass `switchSlot` when the switch must open a menu; otherwise the built-in
 * `SidebarWorkspaceSwitch` is rendered with `switchProps` spread onto it.
 */
export function SidebarHeader({
  initial,
  name,
  switchProps,
  switchSlot,
  onCollapse,
  collapseLabel = "Collapse sidebar",
  className,
}: SidebarHeaderProps) {
  return (
    <div className={cn("relative mb-2.5 flex h-9 items-center gap-1.5", className)}>
      {switchSlot ?? <SidebarWorkspaceSwitch {...switchProps} name={name} initial={initial} />}
      {onCollapse && (
        <button
          type="button"
          aria-label={collapseLabel}
          onClick={onCollapse}
          className="relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-text-secondary motion-colors after:absolute after:top-1/2 after:left-1/2 after:min-h-11 after:min-w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] hover:bg-overlay-ink-6 hover:text-text-primary focus-visible:outline-2 focus-visible:outline-text-brand active:bg-overlay-ink-10"
        >
          <CaretLeft aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}

/**
 * Props every sidebar row shares, whichever element it renders as.
 */
type SidebarItemCommonProps = {
  /** 18px icon, or a `SidebarProjectTile`. */
  icon?: ReactNode;
  /** Count on the right, such as unread items. */
  count?: ReactNode;
  /** Trailing 7px red dot marking the row for attention; the dot itself carries `aria-label="Needs attention"` but no role. */
  attention?: boolean;
  /** Marks the active row: 6% ink fill and `aria-current="page"`. */
  current?: boolean;
  /** Classes merged onto the row. */
  className?: string;
};

/**
 * With `href`, the row is a real link and takes anchor props; without it, a `type="button"` button.
 * The `current` flag adds `aria-current="page"` to either.
 */
export type SidebarItemProps =
  | (SidebarItemCommonProps & {
      /** Destination; setting it switches the row to an anchor. */
      href: string;
    } & Omit<ComponentProps<"a">, "className" | "href" | "type">)
  | (SidebarItemCommonProps & {
      /** Leave it out to render a button instead of a link. */
      href?: undefined;
    } & ButtonProps);

/**
 * Figma sidebar `Item`: 32px row, 12px radius, 10px gap; the current item is 6% ink with a 4px
 * high-contrast bar in the column gutter, 4px from the column edge and 4px from the row.
 * Pass `href` to render an `<a>` with the same look.
 *
 * Part of {@link Sidebar}.
 */
export function SidebarItem({ icon, count, attention, current, className, children, ...props }: SidebarItemProps) {
  const classes = cn(
    "relative flex h-8 pointer-coarse:h-11 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left text-label-md text-text-primary",
    "motion-colors",
    current
      ? "bg-overlay-ink-6 before:absolute before:top-1.5 before:bottom-1.5 before:-left-2 before:w-1 before:rounded-full before:bg-text-primary before:content-['']"
      : "hover:bg-overlay-ink-4",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-text-brand",
    className,
  );

  const content = (
    <>
      {icon && (
        <span data-slot="icon" className="flex shrink-0 [&>svg]:size-4.5">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {count !== undefined && <span className="shrink-0 text-body-sm text-text-secondary">{count}</span>}
      {attention && <span aria-label="Needs attention" className="size-[7px] shrink-0 rounded-full bg-text-danger" />}
    </>
  );

  if (props.href !== undefined) {
    const { href, ...anchorProps } = props;
    return (
      <a href={href} aria-current={current ? "page" : undefined} className={classes} {...anchorProps}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" aria-current={current ? "page" : undefined} className={classes} {...props}>
      {content}
    </button>
  );
}

/**
 * A 22px rounded tile with a 14px inverse icon, for project rows. Set the fill with `className`.
 *
 * Part of {@link Sidebar}.
 */
export function SidebarProjectTile({
  className,
  ...props
}: Omit<ComponentProps<"span">, "className"> & {
  /** Classes merged onto the tile; the fill color comes from here. */
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-5.5 items-center justify-center rounded-xs bg-interactive-primary text-text-inverse [&>svg]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Props for {@link SidebarGroup}.
 */
export type SidebarGroupProps = {
  /** Group caption; also the collapsible trigger's label. */
  label: ReactNode;
  /**
   * Whether the group starts expanded.
   * @default true
   */
  defaultOpen?: boolean;
  /** Rows or projects inside the group. */
  children: ReactNode;
  /** Classes merged onto the group. */
  className?: string;
};

/**
 * A collapsible group: 28px label in secondary text with a 14px caret, 14px above.
 *
 * Part of {@link Sidebar}. The group is uncontrolled after mount; the caret rotates from pointing
 * right (collapsed) to down (open) and the panel height animates.
 */
export function SidebarGroup({ label, defaultOpen = true, children, className }: SidebarGroupProps) {
  return (
    <Collapsible.Root defaultOpen={defaultOpen} className={cn("relative mt-3.5 flex flex-col gap-0.5", className)}>
      <Collapsible.Trigger className="group flex h-7 pointer-coarse:h-11 w-fit cursor-pointer items-center gap-1 px-2.5 text-label-md text-text-secondary motion-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-text-brand">
        {label}
        <CaretDown
          aria-hidden
          className="size-3.5 transition-transform duration-200 ease-out-quint group-not-data-panel-open:-rotate-90 group-data-panel-open:rotate-0"
        />
      </Collapsible.Trigger>
      <Collapsible.Panel className="flex motion-collapse flex-col gap-0.5">{children}</Collapsible.Panel>
    </Collapsible.Root>
  );
}

const ROW = 32;
const GAP = 2;
/** Row height when a coarse pointer forces every row to the 44px touch floor, matching `SidebarItem`. */
const TOUCH_ROW = 44;

/** Connector path of the Figma `Tree`: one 1.5px line with a 9px curve into the middle of each child row. */
function branchesPath(count: number, row: number): string {
  const centers = Array.from({ length: count }, (_, index) => row / 2 + index * (row + GAP));
  const last = centers.at(-1) ?? 0;
  const trunk = `M0.75 0V${last - 9}`;
  const branches = centers.map((center) => {
    const start = center - 9;
    return `M0.75 ${start}C0.75 ${start + 4.909} 4.841 ${center} 9.75 ${center}H13.75`;
  });
  return [trunk, ...branches].join("");
}

/**
 * Figma `Tree`: nested sidebar items with 16px icons, 20px in, joined to the parent by curved connectors.
 *
 * Part of {@link Sidebar}. The connector is one SVG path computed from the child count, so it
 * assumes 32px rows with a 2px gap; pass the child rows directly rather than wrapping them.
 * A coarse pointer grows the rows to 44px, and the path is recomputed at the same row height
 * so the branches keep landing in the middle of each row.
 */
// prettier-ignore
export function SidebarTree({ children, className }: {
  /** Child rows; their count and order decide the connector shape. */
  children: ReactNode;
  /** Classes merged onto the tree wrapper. */
  className?: string;
}) {
  const coarse = useMediaQuery(COARSE_QUERY);
  const count = Children.count(children);
  const row = coarse ? TOUCH_ROW : ROW;
  const height = row / 2 + (count - 1) * (row + GAP) + 0.75;
  return (
    <div
      className={cn(
        // A current child row's bar reaches back past the 20px lead and the 16px connector, so it
        // lands in the column's gutter beside the top-level bars rather than on the connector.
        "relative flex items-start pl-5 [&_[data-slot=icon]>svg]:size-4 [&_[aria-current=page]]:before:-left-11",
        className,
      )}
    >
      <svg
        aria-hidden
        width="16"
        height={height}
        viewBox={`0 0 16 ${height}`}
        fill="none"
        className="shrink-0 overflow-visible"
      >
        <path d={branchesPath(count, row)} strokeWidth="1.5" className="stroke-overlay-ink-16" />
      </svg>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
    </div>
  );
}

/**
 * Pushes the account card to the bottom.
 *
 * Part of {@link Sidebar}; it grows to fill the remaining column height.
 */
export function SidebarSpacer() {
  return <div aria-hidden className="min-h-px flex-1" />;
}

/**
 * Props for {@link SidebarAccount}: every button prop plus the identity lines it shows.
 */
export type SidebarAccountProps = ButtonProps & {
  /** Initials on the 36px sky avatar tile. */
  initials: ReactNode;
  /** Account name. */
  name: ReactNode;
  /** Email line under the name. */
  email?: ReactNode;
};

/**
 * Figma sidebar `Account`: a 54px row with a 36px sky avatar tile and an up-down caret.
 *
 * Part of {@link Sidebar}. The row is a button, so pair it with a menu when it should open an
 * account switcher.
 */
export function SidebarAccount({ initials, name, email, className, ...props }: SidebarAccountProps) {
  return (
    <button
      type="button"
      className={cn(
        "relative flex w-full cursor-pointer items-center gap-2.5 rounded-lg py-2 pr-2 pl-1.5 text-left motion-colors hover:bg-overlay-ink-4 data-popup-open:bg-overlay-ink-6",
        "focus-visible:outline-2 focus-visible:outline-text-brand",
        className,
      )}
      {...props}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-sky-200 text-label-md text-surface-ink">
        {initials}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label-md text-text-primary">{name}</span>
        {email && <span className="truncate text-caption text-text-secondary">{email}</span>}
      </span>
      <CaretUpDown aria-hidden className="size-4 shrink-0 text-text-primary" />
    </button>
  );
}

/**
 * Props for {@link SidebarProject}.
 */
export type SidebarProjectProps = {
  /** A `SidebarProjectTile`. */
  icon: ReactNode;
  /** Project name; truncated in the row. */
  label: ReactNode;
  /** Marks the active project: 6% ink row and `aria-current="page"`. */
  current?: boolean;
  /**
   * Whether the project starts expanded in uncontrolled mode.
   * @default false
   */
  defaultOpen?: boolean;
  /** Expanded state in controlled mode; pass `onOpenChange` with it. */
  open?: boolean;
  /** Fires with the next expanded state when the row is toggled. */
  onOpenChange?: (open: boolean) => void;
  /**
   * The project's "More" control, such as a `MenuTrigger` whose render target is
   * `<SidebarProjectMore />`. It replaces the chevron while the project is open.
   */
  actions?: ReactNode;
  /** Chats and documents in the project, shown in a `SidebarTree` when open. */
  children?: ReactNode;
  /** Classes merged onto the project block. */
  className?: string;
};

/**
 * Figma sidebar project row (88:848, Menu=Project 314:12407): tile, name and a
 * 14px chevron (down when open). An open project shows the 16px "More" button in
 * place of the chevron, on a 6% ink row; a collapsed project keeps the chevron.
 *
 * Part of {@link Sidebar}. The expanded state works uncontrolled (`defaultOpen`) or controlled
 * (`open` + `onOpenChange`). A project without children renders no panel and no chevron; the
 * trigger still toggles the open state, and any `actions` stay visible.
 */
export function SidebarProject({
  icon,
  label,
  current,
  defaultOpen = false,
  open,
  onOpenChange,
  actions,
  children,
  className,
}: SidebarProjectProps) {
  const hasChildren = Children.count(children) > 0;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const handleOpenChange = (next: boolean) => {
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  };
  return (
    <Collapsible.Root open={isOpen} onOpenChange={handleOpenChange} className={cn("flex flex-col gap-0.5", className)}>
      <div
        className={cn(
          "group/project relative flex h-8 pointer-coarse:h-11 items-center rounded-md has-data-popup-open:bg-overlay-ink-6",
          "motion-colors",
          current
            ? "bg-overlay-ink-6 before:absolute before:top-1.5 before:bottom-1.5 before:-left-2 before:w-1 before:rounded-full before:bg-text-primary before:content-['']"
            : "hover:bg-overlay-ink-4",
        )}
      >
        <Collapsible.Trigger
          aria-current={current ? "page" : undefined}
          className={cn(
            "group/trigger flex h-8 pointer-coarse:h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left text-label-md text-text-primary",
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-text-brand",
          )}
        >
          <span data-slot="icon" className="flex shrink-0">
            {icon}
          </span>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {hasChildren && (
            <span
              aria-hidden
              className={cn("flex size-3.5 shrink-0 [&>svg]:size-3.5", actions !== undefined && isOpen && "invisible")}
            >
              <CaretRight className="transition-transform duration-200 ease-out-quint group-data-panel-open/trigger:rotate-90" />
            </span>
          )}
        </Collapsible.Trigger>
        {actions !== undefined && (
          <span className={cn("absolute right-2.5 flex", !hasChildren || isOpen ? "visible" : "invisible")}>
            {actions}
          </span>
        )}
      </div>
      {hasChildren && (
        <Collapsible.Panel className="motion-collapse">
          <SidebarTree>{children}</SidebarTree>
        </Collapsible.Panel>
      )}
    </Collapsible.Root>
  );
}

/**
 * Props for {@link SidebarProjectMore}: every button prop plus the accessible label.
 */
export type SidebarProjectMoreProps = ButtonProps & {
  /**
   * Accessible name of the button.
   * @default "Project actions"
   */
  label?: string;
};

/**
 * The 16px "More" button of a project row.
 *
 * Part of {@link Sidebar}; its tap target is widened to 44px by a pseudo-element so the small glyph
 * stays easy to hit.
 */
export function SidebarProjectMore({ label = "Project actions", className, ...props }: SidebarProjectMoreProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "relative flex size-4 cursor-pointer items-center justify-center rounded-xs text-text-primary motion-colors after:absolute after:top-1/2 after:left-1/2 after:min-h-11 after:min-w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] hover:bg-overlay-ink-6 focus-visible:outline-2 focus-visible:outline-text-brand",
        className,
      )}
      {...props}
    >
      <DotsThree aria-hidden className="size-4" />
    </button>
  );
}

/**
 * Props for {@link SidebarAddButton}: every button prop plus the trailing icon.
 */
export type SidebarAddButtonProps = ButtonProps & {
  /** Icon after the label; defaults to a 16px plus circle. @default a 16px plus-circle (`PlusCircle`) icon */
  icon?: ReactNode;
};

/** Default trailing icon of {@link SidebarAddButton}. */
const addIcon = <PlusCircle />;

/**
 * Figma `Add project`: a 36px button with a 1px inside dashed border (4/3 dash,
 * 20% ink), label then a 16px plus-circle, 12px above. The border is an SVG rect
 * so the dash matches; its 2px stroke is clipped to the inner 1px.
 *
 * Part of {@link Sidebar}.
 */
export function SidebarAddButton({ icon = addIcon, className, children, ...props }: SidebarAddButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "relative mt-2 flex h-9 pointer-coarse:h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-md text-label-md text-text-secondary motion-colors hover:bg-overlay-ink-4",
        "focus-visible:outline-2 focus-visible:outline-text-brand",
        className,
      )}
      {...props}
    >
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full text-overlay-ink-20">
        <rect
          width="100%"
          height="100%"
          rx="10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      </svg>
      {children}
      <span data-slot="icon" className="flex [&>svg]:size-4">
        {icon}
      </span>
    </button>
  );
}

/**
 * A `div` prop set with an optional `className`, exported so callers can type their own sidebar
 * pieces the same way the internal parts do.
 */
export type { DivProps as SidebarDivProps };
