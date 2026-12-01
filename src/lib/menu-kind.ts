import * as React from "react";
import {
  ContextMenu as ContextMenuPrimitive,
  DropdownMenu as DropdownMenuPrimitive
} from "radix-ui";

import { holdMenuInModal, ScrimStateContext } from "./modal-scrim";

/** Which menu a shared item renders in, so the DropdownMenu items also render inside a ContextMenu. */
export const MenuKindContext = React.createContext<"dropdown" | "context">("dropdown");

/**
 * Whether a modal layer Cipher does not own (a modal Popover, Select or another library's dialog) is
 * open, read from the body pointer lock Radix holds while one is. Menus are non-modal by default so
 * opening one never restyles the whole document, but inside such a layer a non-modal menu would let one
 * outside click dismiss the menu and the layer under it, and the lock is already held there, so the
 * menu stays modal at little cost. Inside a Cipher Dialog, Sheet or AlertDialog it stays non-modal and
 * the layer holds it modal instead (holdMenuInModal), except inside a popover in that layer: the
 * popover portals outside the layer, so the hold could not cover it and the menu stays Radix-modal.
 */
const isInsideModalLayer = () =>
  typeof document !== "undefined" && document.body.style.pointerEvents === "none";

/** Whether menus here open inside a Cipher modal layer, which holds them modal while they are open. */
export const MenuInLayerContext = React.createContext(false);

/** The modal value a menu inherits, sampled each time it opens: by the trigger, by a controlled `open` prop, or on mount when it mounts open. Call `onOpenChange` from the Root's handler. */
export function useInheritedModal(
  modal: boolean | undefined,
  open: boolean | undefined,
  defaultOpen: boolean | undefined
) {
  const layer = React.useContext(ScrimStateContext);
  const inLayer = modal === undefined && layer.open && layer.modal;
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
  React.useEffect(() => {
    if (state.open && inLayer) return holdMenuInModal();
  }, [state.open, inLayer]);
  return [modal ?? (state.insideModal && !inLayer), onOpenChange, inLayer] as const;
}

/** The Radix primitives for the menu an item sits in. Both share the same Menu parts and props. */
export const useMenuPrimitive = () =>
  (React.useContext(MenuKindContext) === "context"
    ? ContextMenuPrimitive
    : DropdownMenuPrimitive) as typeof DropdownMenuPrimitive;

/** True while a row action closes its menu through the row's select path, so the row's own handlers and a radio group's value change skip that synthetic select. */
export const rowActionClose = { active: false };
