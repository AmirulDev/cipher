"use client";

import * as React from "react";

import { cn } from "../lib/utils";
import { Button } from "./button";

import styles from "./data.module.css";

const SWIPE_DISTANCE = 48;

export interface ColumnWindowOptions {
  /** How many columns take part: every column that is not pinned (selection, name, actions). */
  total: number;
  /** The narrowest a paged column may be, in CSS pixels, or a function of the container's width for a layout that changes with it. */
  columnMinWidth: number | ((width: number) => number);
  /** Inline space the pinned columns keep for themselves, in CSS pixels: selection, name and actions together. Also takes a function of the container's width. */
  reserve: number | ((width: number) => number);
}

const atWidth = (value: number | ((width: number) => number), width: number) =>
  typeof value === "function" ? value(width) : value;

export interface ColumnWindow {
  /** Index of the first column in view. */
  start: number;
  /** How many columns are in view. */
  size: number;
  total: number;
  /** The measured container width in CSS pixels, null before the first layout. Pages use it to fold row actions or shorten labels at the same breakpoints as reserve. */
  width: number | null;
  /** Some columns are out of view, so the table pages them and ColumnPager shows. */
  paged: boolean;
  /** The page in view still overflows a container that scrolls sideways, so the table keeps native scrolling and takes no swipes. */
  overflowing: boolean;
  canPrevious: boolean;
  canNext: boolean;
  previous: () => void;
  next: () => void;
  /** The columns in view, taken in order from the full list. */
  slice: <Item>(items: readonly Item[]) => Item[];
  /** Set by Table or DataTable on their scroll container, which the window measures and takes swipes on. */
  containerRef: (node: HTMLElement | null) => void;
  /** Set by DataTable while it is stacked, when every column shows as a line and nothing pages. */
  suspend: (suspended: boolean) => void;
}

/**
 * Pages a table's unpinned columns as a block when they don't all fit, so pinned names and actions keep
 * their width instead of the table scrolling sideways. Pass the result to Table or DataTable as columnWindow
 * and to a ColumnPager in a band above the table. With every column in view it changes nothing.
 */
export function useColumnWindow({
  total,
  columnMinWidth,
  reserve
}: ColumnWindowOptions): ColumnWindow {
  const [container, setContainer] = React.useState<HTMLElement | null>(null);
  const [width, setWidth] = React.useState<number | null>(null);
  const [overflowing, setOverflowing] = React.useState(false);
  const [suspended, suspend] = React.useState(false);
  const [requestedStart, setStart] = React.useState(0);

  React.useLayoutEffect(() => {
    if (!container) return undefined;
    const measure = () => {
      setWidth(container.clientWidth);
      const scrolls = ["auto", "scroll"].includes(getComputedStyle(container).overflowX);
      setOverflowing(scrolls && container.scrollWidth > container.clientWidth + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    const observeContent = () =>
      [...Array.from(container.children), ...container.querySelectorAll("table")].forEach(
        (element) => observer.observe(element)
      );
    observer.observe(container);
    observeContent();
    const children = new MutationObserver(() => {
      observeContent();
      measure();
    });
    children.observe(container, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      children.disconnect();
    };
  }, [container]);

  const fits =
    width === null
      ? total
      : Math.floor((width - atWidth(reserve, width)) / atWidth(columnMinWidth, width));
  const size = suspended ? total : Math.max(1, Math.min(total, fits));
  const paged = size < total;
  const start = paged ? Math.min(Math.max(requestedStart, 0), total - size) : 0;
  const canPrevious = start > 0;
  const canNext = start + size < total;
  const previous = React.useCallback(() => setStart(Math.max(start - size, 0)), [start, size]);
  const next = React.useCallback(
    () => setStart(Math.min(start + size, total - size)),
    [start, size, total]
  );

  React.useEffect(() => {
    if (!container || !paged || overflowing) return undefined;
    let origin: { x: number; y: number; id: number } | null = null;
    const down = (event: PointerEvent) => {
      const owner = (event.target as Element | null)?.closest("[data-column-window]");
      origin =
        event.pointerType === "mouse" || owner !== container
          ? null
          : { x: event.clientX, y: event.clientY, id: event.pointerId };
    };
    const up = (event: PointerEvent) => {
      if (!origin || origin.id !== event.pointerId) return;
      const dx = event.clientX - origin.x;
      const dy = event.clientY - origin.y;
      origin = null;
      if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const forward = getComputedStyle(container).direction === "rtl" ? dx > 0 : dx < 0;
      if (forward) next();
      else previous();
    };
    const cancel = () => {
      origin = null;
    };
    container.addEventListener("pointerdown", down);
    container.addEventListener("pointerup", up);
    container.addEventListener("pointercancel", cancel);
    return () => {
      container.removeEventListener("pointerdown", down);
      container.removeEventListener("pointerup", up);
      container.removeEventListener("pointercancel", cancel);
    };
  }, [container, paged, overflowing, next, previous]);

  const slice = React.useCallback(
    <Item,>(items: readonly Item[]) => (paged ? items.slice(start, start + size) : [...items]),
    [paged, start, size]
  );

  return React.useMemo(
    () => ({
      start,
      size,
      total,
      width,
      paged,
      overflowing,
      canPrevious,
      canNext,
      previous,
      next,
      slice,
      containerRef: setContainer,
      suspend
    }),
    [start, size, total, width, paged, overflowing, canPrevious, canNext, previous, next, slice]
  );
}

/** Attributes for the container a column window measures: the pinned columns' edge fades read them. */
export const columnWindowAttributes = (columnWindow: ColumnWindow | undefined) =>
  columnWindow?.paged
    ? {
        "data-column-window": "",
        "data-window-scroll": columnWindow.overflowing || undefined,
        "data-window-before": columnWindow.canPrevious || undefined,
        "data-window-after": columnWindow.canNext || undefined
      }
    : {};

/**
 * The columns in view, such as "Environments 1–3 of 9", with previous and next buttons, for a band above a
 * table that pages its columns with useColumnWindow. Renders nothing while every column fits.
 */
export function ColumnPager({
  columnWindow,
  label = "Columns",
  shortLabel,
  className
}: {
  columnWindow: ColumnWindow;
  /** The columns' plural name, for the position and the button names. */
  label?: string;
  /** Replaces label in the position while one column shows at a time, such as "Env 4 of 9". */
  shortLabel?: string;
  className?: string;
}) {
  if (!columnWindow.paged) return null;
  const { start, size, total } = columnWindow;
  const position =
    size === 1
      ? `${shortLabel ?? label} ${start + 1} of ${total}`
      : `${label} ${start + 1}–${start + size} of ${total}`;
  const noun = label.toLowerCase();
  return (
    <div data-slot="column-pager" className={cn(styles.columnPager, className)}>
      <span className={styles.columnPagerPosition} aria-live="polite">
        {position}
      </span>
      <Button
        variant="ghost"
        size="icon-xs"
        icon="chev-left"
        iconOnly
        disabledReason={columnWindow.canPrevious ? undefined : "Already at the start"}
        onClick={columnWindow.previous}
      >
        {`Previous ${noun}`}
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        icon="chev-right"
        iconOnly
        disabledReason={columnWindow.canNext ? undefined : "Already at the end"}
        onClick={columnWindow.next}
      >
        {`Next ${noun}`}
      </Button>
    </div>
  );
}
