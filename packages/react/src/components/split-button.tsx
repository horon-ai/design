import { Button as BaseButton } from "@base-ui/react/button";
import { CaretDown } from "@phosphor-icons/react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";
import { Menu, MenuContent, MenuTrigger } from "./menu";

/**
 * Props of {@link SplitButton}: the Base UI button props (`onClick`, `disabled`, `type`, plus
 * aria attributes) with the label, icon and menu the split pill adds.
 */
export type SplitButtonProps = Omit<ComponentProps<typeof BaseButton>, "className" | "children"> & {
  /** Primary action label, rendered at `label-md` inside the left half. */
  children: ReactNode;
  /** 16px leading icon. */
  icon?: ReactNode;
  /** Menu items (`MenuItem`, `MenuSeparator`) opened by the caret. Without it the pill is a single full-round button. */
  menu?: ReactNode;
  /** Accessible name of the caret trigger. @default "More actions" */
  menuLabel?: string;
  /** Extra classes on the pill container, which owns the fill, the press scale and the disabled dim. */
  className?: string;
};

const halfClass =
  "relative inline-flex h-full cursor-pointer items-center select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-brand data-disabled:cursor-not-allowed";

/**
 * Paper `Split button` (1VGK-0): one primary pill on `Button`'s 32px rung, two hit areas split by a 1x18 bar.
 *
 * The container owns the primary fill, the 0.97 press scale and the 40% disabled dim, so both halves
 * stay one pill; the caret opens the menu aligned to the end and rotates while the popup is open.
 * Without `menu` there is no divider or caret and the button keeps a full round shape.
 *
 * @example
 * ```tsx
 * import { MenuItem, SplitButton } from "@horon-ai/react";
 *
 * function Publish() {
 *   return (
 *     <SplitButton
 *       menuLabel="Publish options"
 *       onClick={() => publishNow()}
 *       menu={
 *         <>
 *           <MenuItem onClick={() => schedulePublish()}>Schedule</MenuItem>
 *           <MenuItem onClick={() => saveDraft()}>Save as draft</MenuItem>
 *         </>
 *       }
 *     >
 *       Publish
 *     </SplitButton>
 *   );
 * }
 * ```
 */
export function SplitButton({
  children,
  icon,
  menu,
  menuLabel = "More actions",
  disabled,
  className,
  ...props
}: SplitButtonProps) {
  return (
    <div
      className={cn(
        "inline-flex h-8 pointer-coarse:h-11 shrink-0 items-center rounded-full bg-interactive-primary text-label-md text-interactive-on-primary",
        "[--pill-h:2rem] pointer-coarse:[--pill-h:2.75rem] [--pill-px:0.75rem]",
        // The press and the disabled dim belong to the pill, not to one half: the fill is the container's,
        // so shrinking a half alone moves the label inside a fixed pill.
        "transition-[scale,background-color,opacity] duration-150 ease-out-quint",
        "hover:bg-interactive-primary-hover has-[[data-disabled]]:opacity-40 has-[[data-disabled]]:hover:bg-interactive-primary",
        "has-[button:active:not(:disabled,[data-disabled],[aria-disabled=true])]:scale-[0.97]",
        className,
      )}
    >
      <BaseButton
        disabled={disabled}
        className={cn(
          halfClass,
          "gap-1.5 [&_svg]:size-4",
          menu
            ? cn("rounded-l-full pr-2", icon !== undefined ? "pill-mark-s [--pill-mark:1rem]" : "pill-text-s")
            : cn("rounded-full", icon !== undefined ? "pill-mark-s pill-text-e [--pill-mark:1rem]" : "pill-x"),
        )}
        {...props}
      >
        {icon && <span className="flex shrink-0">{icon}</span>}
        <span className="relative text-trim">{children}</span>
      </BaseButton>
      {menu ? (
        <>
          <span aria-hidden className="h-4.5 w-px shrink-0 bg-interactive-on-primary opacity-25" />
          <Menu>
            <MenuTrigger
              disabled={disabled}
              aria-label={menuLabel}
              className={cn(halfClass, "group rounded-r-full pl-2 pill-mark-e [--pill-mark:0.875rem]")}
            >
              <CaretDown
                aria-hidden
                className="size-3.5 transition-transform duration-200 ease-out-quint group-data-popup-open:rotate-180"
              />
            </MenuTrigger>
            <MenuContent align="end">{menu}</MenuContent>
          </Menu>
        </>
      ) : null}
    </div>
  );
}
