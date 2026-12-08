import * as React from "react";
import { ContextMenu as ContextMenuPrimitive } from "radix-ui";

import { overlayCollisionPadding, useCollisionBoundary, usePortalContainer } from "../scope";

import { ListHighlight } from "../lib/list-highlight";
import {
  MenuInLayerContext,
  MenuKindContext,
  rowActionClose,
  useInheritedModal
} from "../lib/menu-kind";
import { cn } from "../lib/utils";
import { DropdownMenuItem } from "./dropdown-menu";
import { Icon } from "./icon";
import { menuRowContent, menuShortcutContent } from "./menu-content";
import { useMenuInset } from "./menu-inset";
import { useSubPlacement } from "./menu-sub-placement";

import menu from "./menu.module.css";
import { LabelTip } from "./tooltip";

/**
 * Whether a pointer has pressed inside the open menu. Radix selects the item under a pointerup that
 * had no pointerdown on it, so the release of the opening right-click or long press would select
 * whichever item the menu placed under the cursor. Items take pointer releases only after a press.
 */
const PressedSinceOpenContext = React.createContext<React.RefObject<boolean> | null>(null);

const FocusBeforeOpenContext = React.createContext<React.RefObject<Element | null> | null>(null);

const TriggerNodeContext = React.createContext<React.RefObject<HTMLSpanElement | null> | null>(
  null
);

/** Like a native context menu, an open menu closes when the window or a scroller holding its trigger scrolls, since it is anchored to the pointer and would otherwise drift from what was right-clicked. Scrolling the menu itself, or anything else, keeps it open. */
function ContextMenu({
  modal,
  open: openProp,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Root>) {
  const pressedSinceOpen = React.useRef(false);
  const triggerNode = React.useRef<HTMLSpanElement | null>(null);
  const [localOpen, setLocalOpen] = React.useState(false);
  const open = openProp ?? localOpen;
  const [inheritedModal, trackOpen, inLayer] = useInheritedModal(modal, openProp, undefined);
  const focusBeforeOpen = React.useRef<Element | null>(null);
  const changeOpen = (next: boolean) => {
    if (next) focusBeforeOpen.current = document.activeElement;
    setLocalOpen(next);
    trackOpen(next);
    onOpenChange?.(next);
  };
  const closeOnScroll = React.useEffectEvent((event: Event) => {
    if (event.target instanceof Node && event.target.contains(triggerNode.current)) {
      changeOpen(false);
    }
  });
  React.useEffect(() => {
    if (!open) return;
    const onScroll = (event: Event) => closeOnScroll(event);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", onScroll, { capture: true });
  }, [open]);
  return (
    <PressedSinceOpenContext value={pressedSinceOpen}>
      <TriggerNodeContext value={triggerNode}>
        <MenuInLayerContext value={inLayer}>
          <FocusBeforeOpenContext value={focusBeforeOpen}>
            <ContextMenuPrimitive.Root
              data-slot="context-menu"
              {...props}
              open={open}
              modal={inheritedModal}
              onOpenChange={changeOpen}
            />
          </FocusBeforeOpenContext>
        </MenuInLayerContext>
      </TriggerNodeContext>
    </PressedSinceOpenContext>
  );
}

function ContextMenuTrigger({
  className,
  disabled,
  onKeyDown,
  onContextMenuCapture,
  ref,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Trigger>) {
  const pressedSinceOpen = React.useContext(PressedSinceOpenContext);
  const triggerNode = React.useContext(TriggerNodeContext);
  const setRefs = React.useCallback(
    (node: HTMLSpanElement | null) => {
      if (triggerNode) triggerNode.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
      return undefined;
    },
    [ref, triggerNode]
  );
  return (
    <ContextMenuPrimitive.Trigger
      ref={setRefs}
      data-slot="context-menu-trigger"
      className={cn("select-none", className)}
      disabled={disabled}
      {...props}
      onContextMenuCapture={(event) => {
        onContextMenuCapture?.(event);
        if (pressedSinceOpen) pressedSinceOpen.current = false;
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || disabled || event.repeat) return;
        if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: rect.left + rect.width / 2,
            clientY: rect.top + rect.height / 2
          })
        );
      }}
    />
  );
}
ContextMenuTrigger.displayName = "ContextMenuTrigger";

function ContextMenuGroup({
  ref,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Group>) {
  return <ContextMenuPrimitive.Group ref={ref} data-slot="context-menu-group" {...props} />;
}
ContextMenuGroup.displayName = "ContextMenuGroup";

function ContextMenuPortal({ ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Portal>) {
  return (
    <ContextMenuPrimitive.Portal
      container={usePortalContainer()}
      data-slot="context-menu-portal"
      {...props}
    />
  );
}

function ContextMenuSub({ ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Sub>) {
  return <ContextMenuPrimitive.Sub data-slot="context-menu-sub" {...props} />;
}

function ContextMenuRadioGroup({
  ref,
  onValueChange,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.RadioGroup>) {
  return (
    <ContextMenuPrimitive.RadioGroup
      ref={ref}
      data-slot="context-menu-radio-group"
      {...props}
      onValueChange={(value) => {
        if (!rowActionClose.active) onValueChange?.(value);
      }}
    />
  );
}
ContextMenuRadioGroup.displayName = "ContextMenuRadioGroup";

function ContextMenuContent({
  className,
  children,
  collisionPadding = overlayCollisionPadding,
  onPointerDownCapture,
  onPointerUpCapture,
  onCloseAutoFocus,
  ref,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Content>) {
  const pressedSinceOpen = React.useContext(PressedSinceOpenContext);
  const insetRef = useMenuInset<HTMLDivElement>();
  const inLayer = React.useContext(MenuInLayerContext);
  const focusBeforeOpen = React.useContext(FocusBeforeOpenContext);
  return (
    <ContextMenuPrimitive.Portal container={usePortalContainer()}>
      <ContextMenuPrimitive.Content
        ref={ref}
        data-slot="context-menu-content"
        collisionPadding={collisionPadding}
        collisionBoundary={useCollisionBoundary()}
        className={cn("z-50", menu.surface, menu.panel, menu.scrollHost, menu.motion, className)}
        {...props}
        onPointerDownCapture={(event) => {
          onPointerDownCapture?.(event);
          if (pressedSinceOpen) pressedSinceOpen.current = true;
        }}
        onPointerUpCapture={(event) => {
          onPointerUpCapture?.(event);
          if (pressedSinceOpen && !pressedSinceOpen.current) event.preventDefault();
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (event.defaultPrevented || !inLayer) return;
          event.preventDefault();
          const previous = focusBeforeOpen?.current;
          if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
        }}
      >
        <div
          ref={insetRef}
          data-slot="context-menu-scroll"
          data-scroll-fade="y"
          className={cn(menu.scroller, menu.inset)}
        >
          <MenuKindContext value="context">{children}</MenuKindContext>
          <ListHighlight tip={LabelTip} />
        </div>
      </ContextMenuPrimitive.Content>
    </ContextMenuPrimitive.Portal>
  );
}
ContextMenuContent.displayName = "ContextMenuContent";

function ContextMenuItem(props: React.ComponentProps<typeof DropdownMenuItem>) {
  return (
    <MenuKindContext value="context">
      <DropdownMenuItem data-slot="context-menu-item" {...props} />
    </MenuKindContext>
  );
}
ContextMenuItem.displayName = "ContextMenuItem";

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubTrigger> & {
  inset?: boolean;
} & { ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.SubTrigger>> }) {
  return (
    <ContextMenuPrimitive.SubTrigger
      ref={ref}
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
      className={cn(menu.row, className)}
      {...props}
    >
      {menuRowContent(children)}
      <Icon name="chev-right" className={menu.trail} />
    </ContextMenuPrimitive.SubTrigger>
  );
}
ContextMenuSubTrigger.displayName = "ContextMenuSubTrigger";

function ContextMenuSubContent({
  className,
  children,
  collisionPadding = overlayCollisionPadding,
  sideOffset = 4,
  alignOffset = -3,
  ref,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubContent>) {
  const insetRef = useMenuInset<HTMLDivElement>();
  const placement = useSubPlacement(ref, { sideOffset, alignOffset, collisionPadding });
  return (
    <ContextMenuPrimitive.Portal container={usePortalContainer()}>
      <ContextMenuPrimitive.SubContent
        ref={placement.ref}
        data-slot="context-menu-sub-content"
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
          data-slot="context-menu-sub-scroll"
          data-scroll-fade="y"
          className={cn(menu.scroller, menu.inset)}
        >
          <MenuKindContext value="context">{children}</MenuKindContext>
          <ListHighlight tip={LabelTip} />
        </div>
      </ContextMenuPrimitive.SubContent>
    </ContextMenuPrimitive.Portal>
  );
}
ContextMenuSubContent.displayName = "ContextMenuSubContent";

function ContextMenuCheckboxItem({
  className,
  children,
  description,
  checked,
  inset,
  onSelect,
  closeOnSelect = false,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.CheckboxItem> & {
  description?: React.ReactNode;
  closeOnSelect?: boolean;
} & {
  inset?: boolean;
} & { ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.CheckboxItem>> }) {
  return (
    <ContextMenuPrimitive.CheckboxItem
      ref={ref}
      data-slot="context-menu-checkbox-item"
      data-inset={inset}
      className={cn(menu.row, className)}
      checked={checked}
      {...props}
      onSelect={(event) => {
        onSelect?.(event);
        if (!closeOnSelect) event.preventDefault();
      }}
    >
      <span className={menu.indicator}>
        <ContextMenuPrimitive.ItemIndicator>
          <Icon name="check" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {menuRowContent(children, description)}
    </ContextMenuPrimitive.CheckboxItem>
  );
}
ContextMenuCheckboxItem.displayName = "ContextMenuCheckboxItem";

function ContextMenuRadioItem({
  className,
  children,
  description,
  inset,
  onSelect,
  closeOnSelect = false,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.RadioItem> & {
  description?: React.ReactNode;
  closeOnSelect?: boolean;
} & {
  inset?: boolean;
} & { ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.RadioItem>> }) {
  return (
    <ContextMenuPrimitive.RadioItem
      ref={ref}
      data-slot="context-menu-radio-item"
      data-inset={inset}
      className={cn(menu.row, className)}
      {...props}
      onSelect={(event) => {
        onSelect?.(event);
        if (!closeOnSelect) event.preventDefault();
      }}
    >
      <span className={menu.indicator}>
        <ContextMenuPrimitive.ItemIndicator>
          <Icon name="check" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {menuRowContent(children, description)}
    </ContextMenuPrimitive.RadioItem>
  );
}
ContextMenuRadioItem.displayName = "ContextMenuRadioItem";

function ContextMenuLabel({
  className,
  inset,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Label> & {
  inset?: boolean;
} & { ref?: React.Ref<React.ComponentRef<typeof ContextMenuPrimitive.Label>> }) {
  return (
    <ContextMenuPrimitive.Label
      ref={ref}
      data-slot="context-menu-label"
      data-inset={inset}
      className={cn(menu.label, className)}
      {...props}
    />
  );
}
ContextMenuLabel.displayName = "ContextMenuLabel";

function ContextMenuSeparator({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  return (
    <ContextMenuPrimitive.Separator
      ref={ref}
      data-slot="context-menu-separator"
      className={cn(menu.separator, className)}
      {...props}
    />
  );
}
ContextMenuSeparator.displayName = "ContextMenuSeparator";

function ContextMenuShortcut({ className, children, ref, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      ref={ref}
      data-slot="context-menu-shortcut"
      className={cn(menu.shortcut, className)}
      {...props}
    >
      {menuShortcutContent(children)}
    </span>
  );
}
ContextMenuShortcut.displayName = "ContextMenuShortcut";

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger
};
