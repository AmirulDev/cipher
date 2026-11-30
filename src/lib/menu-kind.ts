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
export const isInsideModalLayer = () => document.body.style.pointerEvents === "none";

/** The Radix primitives for the menu an item sits in. Both share the same Menu parts and props. */
export const useMenuPrimitive = () =>
  (React.useContext(MenuKindContext) === "context"
    ? ContextMenuPrimitive
    : DropdownMenuPrimitive) as typeof DropdownMenuPrimitive;
