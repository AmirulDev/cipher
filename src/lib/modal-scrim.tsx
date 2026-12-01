import * as React from "react";
import { DismissableLayer, Presence, useComposedRefs } from "radix-ui/internal";

/** Whether the nearest Dialog, Sheet or AlertDialog root is open and modal, so its scrim knows when to show. */
export const ScrimStateContext = React.createContext({ open: false, modal: false });

/** For a surface that portals outside its modal layer, such as a popover, so menus in it do not count on that layer to hold them modal. */
export const outsideModalLayer = { open: false, modal: false };

const LOCK_ATTRIBUTE = "data-cipher-modal";
const MENU_ATTRIBUTE = "data-cipher-menu-open";
let locks = 0;
let pendingRelease: MutationObserver | null = null;
const heldLayers = new Map<Element, number>();
let menuOpenAtPointerDown = false;
const notePointerDown = () => {
  menuOpenAtPointerDown = heldLayers.size > 0;
};

/**
 * Holds the page lock while a modal scrim is mounted. Radix's scroll lock injects a stylesheet and its
 * pointer lock writes `pointer-events: none` to the body, and each restyles the whole document on open
 * and again on close. The scrim covers the page, so the lock is one attribute on the root that a static
 * rule in base.css matches: it overrides the body pointer lock and hides document overflow, keeping a
 * classic scrollbar's gutter so nothing shifts.
 */
function lockPage() {
  locks += 1;
  pendingRelease?.disconnect();
  pendingRelease = null;
  const root = document.documentElement;
  if (root.hasAttribute(LOCK_ATTRIBUTE)) return;
  document.addEventListener("pointerdown", notePointerDown, true);
  root.setAttribute(LOCK_ATTRIBUTE, window.innerWidth > root.clientWidth ? "gutter" : "");
}

function unlockPage() {
  locks -= 1;
  if (locks > 0) return;
  const release = () => {
    if (locks > 0 || document.body.style.pointerEvents === "none") return false;
    document.documentElement.removeAttribute(LOCK_ATTRIBUTE);
    document.removeEventListener("pointerdown", notePointerDown, true);
    menuOpenAtPointerDown = false;
    return true;
  };
  if (release()) return;
  pendingRelease = new MutationObserver(() => {
    if (!release()) return;
    pendingRelease?.disconnect();
    pendingRelease = null;
  });
  pendingRelease.observe(document.body, { attributes: true, attributeFilter: ["style"] });
}

/**
 * A menu inside a modal layer stays non-modal, because a modal menu brings Radix's scroll lock back,
 * and acts modal through the layers open when it opened instead: while it is open their content
 * ignores the pointer, so a press anywhere outside the menu lands on a scrim, and the layer does not
 * dismiss for that press. A layer opened above the menu later stays interactive.
 */
export function holdMenuInModal() {
  const layers = [...document.querySelectorAll("[data-cipher-layer]")];
  for (const layer of layers) {
    heldLayers.set(layer, (heldLayers.get(layer) ?? 0) + 1);
    layer.setAttribute(MENU_ATTRIBUTE, "");
  }
  return () => {
    for (const layer of layers) {
      const count = (heldLayers.get(layer) ?? 1) - 1;
      if (count > 0) {
        heldLayers.set(layer, count);
        continue;
      }
      heldLayers.delete(layer);
      layer.removeAttribute(MENU_ATTRIBUTE);
    }
  };
}

/** Whether the press now dismissing a modal layer began while one of its menus was open, so it only closes the menu. */
export const pressClosedMenu = () => menuOpenAtPointerDown;

function ScrimNode({ ref, style, ...props }: React.ComponentProps<"div">) {
  const open = React.useContext(ScrimStateContext).open;
  const node = React.useRef<HTMLDivElement>(null);
  const composedRef = useComposedRefs(ref, DismissableLayer.useDismissableLayerSurface(), node);
  React.useLayoutEffect(() => {
    lockPage();
    const scrim = node.current;
    const block = (event: WheelEvent) => {
      if (!event.ctrlKey) event.preventDefault();
    };
    scrim?.addEventListener("wheel", block, { passive: false });
    return () => {
      scrim?.removeEventListener("wheel", block);
      unlockPage();
    };
  }, []);
  return (
    <div
      data-state={open ? "open" : "closed"}
      {...props}
      ref={composedRef}
      style={{ pointerEvents: "auto", ...style }}
    />
  );
}

/** The backdrop of a modal Dialog, Sheet or AlertDialog, in place of Radix's overlay and its scroll lock. */
export function ModalScrim(props: React.ComponentProps<"div">) {
  const { open, modal } = React.useContext(ScrimStateContext);
  if (!modal) return null;
  return (
    <Presence.Presence present={open}>
      <ScrimNode {...props} />
    </Presence.Presence>
  );
}
