import * as React from "react";

import { assignRef } from "../lib/descendant-flags";
import { useCollisionBoundary } from "../scope";

type Padding = number | Partial<Record<"top" | "right" | "bottom" | "left", number>>;

type Offsets = { sideOffset: number; alignOffset: number };

/**
 * Radix opens a submenu beside its trigger and only flips sides, so where neither side has room it
 * keeps the preferred one and runs off the edge. This measures the panel as it opens and, only then,
 * offsets it to sit below its trigger, over the parent menu and inside the boundary. Left arrow and
 * Escape still close it back to the trigger.
 */
export function useSubPlacement<T extends HTMLElement>(
  forwardedRef: React.Ref<T> | undefined,
  { sideOffset, alignOffset, collisionPadding }: Offsets & { collisionPadding: Padding }
) {
  const boundary = useCollisionBoundary();
  const [stacked, setStacked] = React.useState<Offsets | null>(null);
  const padLeft =
    typeof collisionPadding === "number" ? collisionPadding : (collisionPadding.left ?? 0);
  const padRight =
    typeof collisionPadding === "number" ? collisionPadding : (collisionPadding.right ?? 0);
  const ref = React.useCallback(
    (element: T | null) => {
      assignRef(forwardedRef, element);
      if (!element) {
        setStacked(null);
        return;
      }
      const labelledBy = element.getAttribute("aria-labelledby");
      const trigger = labelledBy ? element.ownerDocument.getElementById(labelledBy) : null;
      if (!trigger) return;
      const view = element.ownerDocument.documentElement;
      const box = boundary?.getBoundingClientRect();
      const left = Math.max(0, box?.left ?? 0) + padLeft;
      const right = Math.min(view.clientWidth, box?.right ?? view.clientWidth) - padRight;
      const anchor = trigger.getBoundingClientRect();
      const width = element.offsetWidth;
      if (width <= Math.max(right - anchor.right, anchor.left - left) - sideOffset) return;
      const x = Math.max(left, Math.min(anchor.left, right - width));
      setStacked({
        sideOffset: element.dir === "rtl" ? anchor.left - x - width : x - anchor.right,
        alignOffset: anchor.height + 4
      });
    },
    [forwardedRef, boundary, padLeft, padRight, sideOffset]
  );
  return {
    ref,
    sideOffset: stacked?.sideOffset ?? sideOffset,
    alignOffset: stacked?.alignOffset ?? alignOffset
  };
}
