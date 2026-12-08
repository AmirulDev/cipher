import * as React from "react";
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import { useComposedRefs } from "radix-ui/internal";

import { overlayCollisionPadding, useCollisionBoundary, usePortalContainer } from "../scope";

import { ListHighlight } from "../lib/list-highlight";
import {
  MenuInLayerContext,
  rowActionClose,
  useInheritedModal,
  useMenuPrimitive
} from "../lib/menu-kind";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Icon, type IconSource } from "./icon";
import { menuRowContent, menuShortcutContent } from "./menu-content";
import { useMenuInset } from "./menu-inset";
import { useSubPlacement } from "./menu-sub-placement";
import { LabelTip, useReason } from "./tooltip";

import menu from "./menu.module.css";

const TriggerNodeContext = React.createContext<React.RefObject<HTMLElement | null> | null>(null);

function DropdownMenu({
  modal,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  const [inheritedModal, trackOpen, inLayer] = useInheritedModal(
    modal,
    props.open,
    props.defaultOpen
  );
  const triggerNode = React.useRef<HTMLElement | null>(null);
  return (
    <MenuInLayerContext value={inLayer}>
      <TriggerNodeContext value={triggerNode}>
        <DropdownMenuPrimitive.Root
          data-slot="dropdown-menu"
          {...props}
          modal={inheritedModal}
          onOpenChange={(open) => {
            trackOpen(open);
            onOpenChange?.(open);
          }}
        />
      </TriggerNodeContext>
    </MenuInLayerContext>
  );
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal
      container={usePortalContainer()}
      data-slot="dropdown-menu-portal"
      {...props}
    />
  );
}

function DropdownMenuTrigger({
  className,
  asChild,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  const triggerNode = React.useContext(TriggerNodeContext);
  const setRefs = useComposedRefs(ref, (node: HTMLButtonElement | null) => {
    if (triggerNode) triggerNode.current = node;
  });
  return asChild ? (
    <DropdownMenuPrimitive.Trigger
      ref={setRefs}
      asChild
      data-slot="dropdown-menu-trigger"
      className={className}
      {...props}
    >
      {children}
    </DropdownMenuPrimitive.Trigger>
  ) : (
    <DropdownMenuPrimitive.Trigger
      ref={setRefs}
      asChild
      data-slot="dropdown-menu-trigger"
      {...props}
    >
      <Button type="button" variant="outline" className={className}>
        {children}
      </Button>
    </DropdownMenuPrimitive.Trigger>
  );
}
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";

function DropdownMenuContent({
  className,
  children,
  collisionPadding = overlayCollisionPadding,
  align = "start",
  sideOffset = 4,
  onCloseAutoFocus,
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  const insetRef = useMenuInset<HTMLDivElement>();
  const inLayer = React.useContext(MenuInLayerContext);
  const triggerNode = React.useContext(TriggerNodeContext);
  return (
    <DropdownMenuPrimitive.Portal container={usePortalContainer()}>
      <DropdownMenuPrimitive.Content
        ref={ref}
        data-slot="dropdown-menu-content"
        collisionPadding={collisionPadding}
        collisionBoundary={useCollisionBoundary()}
        sideOffset={sideOffset}
        align={align}
        className={cn("z-50", menu.surface, menu.panel, menu.scrollHost, menu.motion, className)}
        {...props}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (event.defaultPrevented || !inLayer) return;
          event.preventDefault();
          triggerNode?.current?.focus({ preventScroll: true });
        }}
      >
        <div
          ref={insetRef}
          data-slot="dropdown-menu-scroll"
          data-scroll-fade="y"
          className={cn(menu.scroller, menu.inset)}
        >
          {children}
          <ListHighlight tip={LabelTip} />
        </div>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  );
}
DropdownMenuContent.displayName = "DropdownMenuContent";

function DropdownMenuGroup({
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  const Primitive = useMenuPrimitive();
  return <Primitive.Group ref={ref} data-slot="dropdown-menu-group" {...props} />;
}
DropdownMenuGroup.displayName = "DropdownMenuGroup";

type DropdownMenuItemAction = {
  /** The accessible name. Name the row too when the action alone is ambiguous ("Delete Expiring in 30 days"). */
  label: string;
  icon: IconSource;
  variant?: "default" | "destructive";
  /** Runs on click, Enter or Space. The menu then closes unless the handler calls event.preventDefault(). */
  onSelect: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

const moveFromAction = (event: React.KeyboardEvent<HTMLButtonElement>) => {
  const button = event.currentTarget;
  const row = button.parentElement?.previousElementSibling as HTMLElement | null;
  if (event.key === " ") event.stopPropagation();
  if (event.key === "ArrowLeft")
    ((button.previousElementSibling as HTMLElement | null) ?? row)?.focus();
  else if (event.key === "ArrowRight") (button.nextElementSibling as HTMLElement | null)?.focus();
  else if (["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
    row?.focus();
    row?.dispatchEvent(
      new KeyboardEvent("keydown", { key: event.key, bubbles: true, cancelable: true })
    );
  } else return;
  event.preventDefault();
};

/** The actions row shared by every menu item kind: the trailing buttons, their keyboard and pointer handling, and closing the menu through the row's own select path without running its onSelect or onClick. */
function useRowActions(
  actions: DropdownMenuItemAction[] | undefined,
  {
    onClick,
    onKeyDown,
    onPointerLeave
  }: {
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
    onPointerLeave?: React.PointerEventHandler<HTMLDivElement>;
  }
) {
  const [actionFocused, setActionFocused] = React.useState(false);
  const rowProps = {
    ...(actionFocused && { "data-highlighted": "" }),
    onClick: (event: React.MouseEvent<HTMLDivElement>) => {
      if (!rowActionClose.active) onClick?.(event);
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (!actions?.length || event.defaultPrevented || event.target !== event.currentTarget)
        return;
      if (event.key !== "ArrowRight") return;
      event.preventDefault();
      (event.currentTarget.nextElementSibling?.firstElementChild as HTMLElement | null)?.focus();
    },
    onPointerLeave: (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event);
      const into = event.relatedTarget;
      if (
        actions?.length &&
        into instanceof Node &&
        event.currentTarget.nextElementSibling?.contains(into)
      )
        event.preventDefault();
    }
  };
  const wrap = (item: React.ReactNode) =>
    actions?.length ? (
      <div
        role="none"
        data-slot="dropdown-menu-item-row"
        className={menu.actionRow}
        style={{ "--cipher-menu-action-count": actions.length } as React.CSSProperties}
      >
        {item}
        <div
          role="none"
          data-slot="dropdown-menu-item-actions"
          className={menu.actions}
          onFocus={() => setActionFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setActionFocused(false);
          }}
          onPointerLeave={(event) => {
            const row = event.currentTarget.previousElementSibling;
            const into = event.relatedTarget;
            if (
              event.pointerType !== "mouse" ||
              event.currentTarget.contains(document.activeElement)
            )
              return;
            if (into instanceof Node && row?.contains(into)) return;
            event.currentTarget.closest<HTMLElement>("[data-radix-menu-content]")?.focus();
          }}
        >
          {actions.map((action) => (
            <Button
              key={action.label}
              variant={action.variant === "destructive" ? "danger-ghost" : "ghost"}
              size="icon-xs"
              icon={action.icon}
              iconOnly
              tabIndex={-1}
              onKeyDown={moveFromAction}
              onClick={(event) => {
                action.onSelect(event);
                if (event.defaultPrevented) return;
                const row = event.currentTarget.parentElement
                  ?.previousElementSibling as HTMLElement | null;
                const view = event.currentTarget.ownerDocument.defaultView;
                const stayOnPage = (click: Event) => click.preventDefault();
                view?.addEventListener("click", stayOnPage);
                rowActionClose.active = true;
                row?.click();
                rowActionClose.active = false;
                view?.removeEventListener("click", stayOnPage);
              }}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>
    ) : (
      item
    );
  return { rowProps, wrap };
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  description,
  disabledReason,
  disabledHint,
  actions,
  onSelect,
  onClick,
  onClickCapture,
  onAuxClickCapture,
  onKeyDown,
  onPointerLeave,
  children,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean;
  variant?: "default" | "destructive";
  description?: React.ReactNode;
  /** Blocks the item and says why: it stays reachable by pointer and keyboard, shows the reason in a tooltip on hover, keyboard focus and tap, exposes it as the accessible description and never runs onSelect. The row keeps its description, or shows disabledHint in its place. */
  disabledReason?: string;
  /** A short line shown in place of the description while disabledReason applies, such as "Needs a connection". The full reason stays in the tooltip. */
  disabledHint?: React.ReactNode;
  /** Icon buttons at the end of the row, outside its select target, such as Share and Delete on a saved view. They show while the row is hovered or active, and always on touch screens. Right arrow moves from the row to them and Left arrow back; using one runs its onSelect, never the row's, and closes the menu. */
  actions?: DropdownMenuItemAction[];
} & { ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.Item>> }) {
  const Primitive = useMenuPrimitive();
  const rowActions = useRowActions(actions, { onClick, onKeyDown, onPointerLeave });
  const reason = disabledReason || undefined;
  const reasonTooltip = useReason(reason);
  const rowDescription = reason ? (disabledHint ?? description) : description;
  const slotted =
    props.asChild && React.isValidElement<{ children?: React.ReactNode }>(children)
      ? children
      : null;
  return rowActions.wrap(
    reasonTooltip.wrap(
      <Primitive.Item
        ref={ref}
        data-slot="dropdown-menu-item"
        data-inset={inset}
        data-variant={variant}
        data-disabled-reason={reason ? "" : undefined}
        className={cn(menu.row, className)}
        {...props}
        {...rowActions.rowProps}
        aria-disabled={reason ? true : props["aria-disabled"]}
        aria-describedby={reasonTooltip.describedBy(props["aria-describedby"])}
        onClickCapture={(event) => {
          if (reason && !rowActionClose.active) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          onClickCapture?.(event);
        }}
        onAuxClickCapture={(event) => {
          if (reason) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          onAuxClickCapture?.(event);
        }}
        onSelect={(event) => {
          if (rowActionClose.active) return;
          if (reason) {
            event.preventDefault();
            return;
          }
          onSelect?.(event);
        }}
      >
        {slotted ? (
          React.cloneElement(
            slotted,
            undefined,
            menuRowContent(slotted.props.children, rowDescription),
            reasonTooltip.description
          )
        ) : (
          <>
            {menuRowContent(children, rowDescription)}
            {reasonTooltip.description}
          </>
        )}
      </Primitive.Item>
    )
  );
}
DropdownMenuItem.displayName = "DropdownMenuItem";

function DropdownMenuCheckboxItem({
  className,
  children,
  description,
  checked,
  onCheckedChange,
  inset,
  actions,
  onSelect,
  onClick,
  onKeyDown,
  onPointerLeave,
  closeOnSelect = false,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem> & {
  description?: React.ReactNode;
  closeOnSelect?: boolean;
  /** Icon buttons at the end of the row, as on DropdownMenuItem. Using one never toggles the item. */
  actions?: DropdownMenuItemAction[];
} & {
  inset?: boolean;
} & { ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.CheckboxItem>> }) {
  const Primitive = useMenuPrimitive();
  const rowActions = useRowActions(actions, { onClick, onKeyDown, onPointerLeave });
  return rowActions.wrap(
    <Primitive.CheckboxItem
      ref={ref}
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(menu.row, className)}
      checked={checked}
      {...props}
      {...rowActions.rowProps}
      onCheckedChange={(next) => {
        if (!rowActionClose.active) onCheckedChange?.(next);
      }}
      onSelect={(event) => {
        if (rowActionClose.active) return;
        onSelect?.(event);
        if (!closeOnSelect) event.preventDefault();
      }}
    >
      <span className={menu.indicator} data-slot="dropdown-menu-checkbox-item-indicator">
        <Primitive.ItemIndicator>
          <Icon name="check" />
        </Primitive.ItemIndicator>
      </span>
      {menuRowContent(children, description)}
    </Primitive.CheckboxItem>
  );
}
DropdownMenuCheckboxItem.displayName = "DropdownMenuCheckboxItem";

function DropdownMenuRadioGroup({
  ref,
  onValueChange,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  const Primitive = useMenuPrimitive();
  return (
    <Primitive.RadioGroup
      ref={ref}
      data-slot="dropdown-menu-radio-group"
      {...props}
      onValueChange={(value) => {
        if (!rowActionClose.active) onValueChange?.(value);
      }}
    />
  );
}
DropdownMenuRadioGroup.displayName = "DropdownMenuRadioGroup";

function DropdownMenuRadioItem({
  className,
  children,
  description,
  inset,
  actions,
  onSelect,
  onClick,
  onKeyDown,
  onPointerLeave,
  closeOnSelect = false,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem> & {
  description?: React.ReactNode;
  closeOnSelect?: boolean;
  /** Icon buttons at the end of the row, as on DropdownMenuItem, such as Share and Delete on the views of a view picker. Using one never changes the group's value. */
  actions?: DropdownMenuItemAction[];
} & {
  inset?: boolean;
} & { ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.RadioItem>> }) {
  const Primitive = useMenuPrimitive();
  const rowActions = useRowActions(actions, { onClick, onKeyDown, onPointerLeave });
  return rowActions.wrap(
    <Primitive.RadioItem
      ref={ref}
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(menu.row, className)}
      {...props}
      {...rowActions.rowProps}
      onSelect={(event) => {
        if (rowActionClose.active) return;
        onSelect?.(event);
        if (!closeOnSelect) event.preventDefault();
      }}
    >
      <span className={menu.indicator} data-slot="dropdown-menu-radio-item-indicator">
        <Primitive.ItemIndicator>
          <Icon name="check" />
        </Primitive.ItemIndicator>
      </span>
      {menuRowContent(children, description)}
    </Primitive.RadioItem>
  );
}
DropdownMenuRadioItem.displayName = "DropdownMenuRadioItem";

function DropdownMenuLabel({
  className,
  inset,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean;
} & { ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.Label>> }) {
  const Primitive = useMenuPrimitive();
  return (
    <Primitive.Label
      ref={ref}
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(menu.label, className)}
      {...props}
    />
  );
}
DropdownMenuLabel.displayName = "DropdownMenuLabel";

function DropdownMenuSeparator({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  const Primitive = useMenuPrimitive();
  return (
    <Primitive.Separator
      ref={ref}
      data-slot="dropdown-menu-separator"
      className={cn(menu.separator, className)}
      {...props}
    />
  );
}
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

function DropdownMenuShortcut({
  className,
  children,
  ref,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      ref={ref}
      data-slot="dropdown-menu-shortcut"
      className={cn(menu.shortcut, className)}
      {...props}
    >
      {menuShortcutContent(children)}
    </span>
  );
}
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";

function DropdownMenuSub({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  const Primitive = useMenuPrimitive();
  return <Primitive.Sub data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean;
} & { ref?: React.Ref<React.ComponentRef<typeof DropdownMenuPrimitive.SubTrigger>> }) {
  const Primitive = useMenuPrimitive();
  return (
    <Primitive.SubTrigger
      ref={ref}
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(menu.row, className)}
      {...props}
    >
      {menuRowContent(children)}
      <Icon name="chev-right" className={menu.trail} />
    </Primitive.SubTrigger>
  );
}
DropdownMenuSubTrigger.displayName = "DropdownMenuSubTrigger";

function DropdownMenuSubContent({
  className,
  children,
  collisionPadding = overlayCollisionPadding,
  sideOffset = 4,
  alignOffset = -3,
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  const Primitive = useMenuPrimitive();
  const insetRef = useMenuInset<HTMLDivElement>();
  const placement = useSubPlacement(ref, { sideOffset, alignOffset, collisionPadding });
  return (
    <Primitive.Portal container={usePortalContainer()}>
      <Primitive.SubContent
        ref={placement.ref}
        data-slot="dropdown-menu-sub-content"
        collisionPadding={collisionPadding}
        collisionBoundary={useCollisionBoundary()}
        sideOffset={placement.sideOffset}
        alignOffset={placement.alignOffset}
        className={cn(
          "z-50",
          menu.surface,
          menu.panel,
          menu.sub,
          menu.scrollHost,
          menu.motion,
          className
        )}
        {...props}
      >
        <div
          ref={insetRef}
          data-slot="dropdown-menu-sub-scroll"
          data-scroll-fade="y"
          className={cn(menu.scroller, menu.inset)}
        >
          {children}
          <ListHighlight tip={LabelTip} />
        </div>
      </Primitive.SubContent>
    </Primitive.Portal>
  );
}
DropdownMenuSubContent.displayName = "DropdownMenuSubContent";

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  type DropdownMenuItemAction,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
};
