import * as React from "react";

import { cn } from "../lib/utils";
import { useControllableState } from "../lib/use-controllable-state";

import styles from "./resizable-panels.module.css";

const KEYBOARD_STEP = 5;

export interface ResizablePanelsProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "children" | "defaultValue"
> {
  /** horizontal puts the panels side by side; vertical puts start above end. Below a 40rem container a horizontal split stacks and stops resizing. */
  direction?: "horizontal" | "vertical";
  start: React.ReactNode;
  end: React.ReactNode;
  /** Share of the container the start panel takes, in percent. Double-clicking the separator returns to it. */
  defaultSize?: number;
  size?: number;
  onSizeChange?: (size: number) => void;
  /** Smallest share of the container, in percent, for the start and end panels. */
  minSizes?: readonly [start: number, end: number];
  /** Names the separator for assistive technology. */
  separatorLabel?: string;
}

function ResizablePanels({
  direction = "horizontal",
  start,
  end,
  defaultSize = 50,
  size,
  onSizeChange,
  minSizes = [10, 10],
  separatorLabel = "Resize panels",
  className,
  style,
  ref,
  ...props
}: ResizablePanelsProps & { ref?: React.Ref<HTMLDivElement> }) {
  const [current, setCurrent] = useControllableState({
    value: size,
    defaultValue: defaultSize,
    onChange: onSizeChange
  });
  const [isResizing, setIsResizing] = React.useState(false);
  const panelsRef = React.useRef<HTMLDivElement>(null);
  const startId = React.useId();
  const min = minSizes[0];
  const max = 100 - minSizes[1];
  const horizontal = direction === "horizontal";
  const resize = (next: number) => setCurrent(Math.min(max, Math.max(min, next)));
  const value = Math.round(current);

  const resizeFromPointer = (event: React.PointerEvent) => {
    const bounds = panelsRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const length = horizontal ? bounds.width : bounds.height;
    const offset = horizontal ? event.clientX - bounds.left : event.clientY - bounds.top;
    if (length > 0) resize((offset / length) * 100);
  };

  return (
    <div
      ref={ref}
      data-slot="resizable-panels"
      data-direction={direction}
      className={cn(styles.root, className)}
      style={{ ...style, "--cipher-resizable-size": `${current}%` } as React.CSSProperties}
      {...props}
    >
      <div ref={panelsRef} className={styles.panels} data-resizing={isResizing || undefined}>
        <div id={startId} data-slot="resizable-panels-start" className={styles.start}>
          {start}
        </div>
        <div
          role="separator"
          tabIndex={0}
          data-slot="resizable-panels-separator"
          aria-label={separatorLabel}
          aria-controls={startId}
          aria-orientation={horizontal ? "vertical" : "horizontal"}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          className={styles.separator}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            setIsResizing(true);
          }}
          onPointerMove={(event) => {
            if (isResizing) resizeFromPointer(event);
          }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              event.currentTarget.releasePointerCapture(event.pointerId);
            setIsResizing(false);
          }}
          onPointerCancel={() => setIsResizing(false)}
          onDoubleClick={() => resize(defaultSize)}
          onKeyDown={(event) => {
            const keys: Record<string, number> = horizontal
              ? { ArrowLeft: current - KEYBOARD_STEP, ArrowRight: current + KEYBOARD_STEP }
              : { ArrowUp: current - KEYBOARD_STEP, ArrowDown: current + KEYBOARD_STEP };
            const next = { ...keys, Home: min, End: max }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            resize(next);
          }}
        />
        <div data-slot="resizable-panels-end" className={styles.end}>
          {end}
        </div>
      </div>
    </div>
  );
}
ResizablePanels.displayName = "ResizablePanels";

export { ResizablePanels };
