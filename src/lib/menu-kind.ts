import * as React from "react";
import {
  ContextMenu as ContextMenuPrimitive,
  DropdownMenu as DropdownMenuPrimitive
} from "radix-ui";

/** Which menu a shared item renders in, so the DropdownMenu items also render inside a ContextMenu. */
export const MenuKindContext = React.createContext<"dropdown" | "context">("dropdown");

/**
 * Whether a modal layer (Dialog, Sheet, AlertDialog, modal Popover) is open, read from the body pointer
 * lock Radix holds while one is. Menus are non-modal by default so opening one never restyles the whole
 * document, but inside a modal layer a non-modal menu would let one outside click dismiss the menu and
 * the layer under it, and the lock is already held there, so the menu stays modal at little cost.
 */
const isInsideModalLayer = () =>
  typeof document !== "undefined" && document.body.style.pointerEvents === "none";

/** The modal value a menu inherits, sampled each time it opens: by the trigger, by a controlled `open` prop, or on mount when it mounts open. Call `onOpenChange` from the Root's handler. */
export function useInheritedModal(open: boolean | undefined, defaultOpen: boolean | undefined) {
  const [state, setState] = React.useState(() => {
    const initial = open ?? defaultOpen ?? false;
    return { open: initial, insideModal: initial && isInsideModalLayer() };
  });
  if (open !== undefined && open !== state.open) {
    setState({ open, insideModal: open ? isInsideModalLayer() : state.insideModal });
  }
  const onOpenChange = (next: boolean) =>
    setState((current) => ({
      open: next,
      insideModal: next ? isInsideModalLayer() : current.insideModal
    }));
  return [state.insideModal, onOpenChange] as const;
}

/** The Radix primitives for the menu an item sits in. Both share the same Menu parts and props. */
export const useMenuPrimitive = () =>
  (React.useContext(MenuKindContext) === "context"
    ? ContextMenuPrimitive
    : DropdownMenuPrimitive) as typeof DropdownMenuPrimitive;

/** True while a row action closes its menu through the row's select path, so the row's own handlers and a radio group's value change skip that synthetic select. */
export const rowActionClose = { active: false };
