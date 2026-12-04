import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Tabs as TabsPrimitive } from "radix-ui";

import { SlidingIndicator } from "../lib/sliding-indicator";
import { useControllableState } from "../lib/use-controllable-state";
import { type MeasureContext, useMeasuredIndicator } from "../lib/use-measured-indicator";
import { cn } from "../lib/utils";
import { Count } from "./badge";
import { Icon } from "./icon";

import controlStyles from "./controls.module.css";
import styles from "./navigation.module.css";

export interface TabDefinition {
  value: string;
  label: React.ReactNode;
  count?: number;
  /** Flags a count that needs attention, such as suspended accounts, so it reads differently from a plain total. */
  countTone?: "neutral" | "warn" | "bad";
  content?: React.ReactNode;
  disabled?: boolean;
  /** Renders a close button inside the tab, and closes it on middle click or on Delete or Backspace while the tab has focus. */
  onClose?: () => void;
}
type TabsWidth = "content" | "full";
export type TabsProps = Omit<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>,
  "onChange"
> & {
  tabs?: TabDefinition[];
  label?: string;
  variant?: "underline" | "segmented";
  width?: TabsWidth;
  onChange?: (value: string) => void;
};

const UNDERLINE_RULE_SPANS = true;

const TabsWidthContext = React.createContext<{
  width: TabsWidth;
  orientation: TabsProps["orientation"];
}>({ width: "content", orientation: "horizontal" });

function Tabs({
  className,
  orientation = "horizontal",
  tabs,
  label,
  variant = "underline",
  width = "content",
  onChange,
  onValueChange,
  value,
  defaultValue,
  children,
  ref,
  ...props
}: TabsProps & { ref?: React.Ref<React.ComponentRef<typeof TabsPrimitive.Root>> }) {
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue: defaultValue ?? tabs?.find((tab) => !tab.disabled)?.value ?? "",
    onChange: (next) => {
      onValueChange?.(next);
      onChange?.(next);
    }
  });
  return (
    <TabsPrimitive.Root
      ref={ref}
      data-slot="tabs"
      data-variant={variant}
      data-width={width}
      orientation={orientation}
      value={selected}
      onValueChange={setSelected}
      className={cn(styles.tabs, className)}
      {...props}
    >
      <TabsWidthContext value={{ width, orientation }}>
        {tabs ? (
          <>
            <TabsList aria-label={label} variant={variant}>
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  disabled={tab.disabled}
                  onClose={tab.onClose}
                >
                  {tab.label}
                  {tab.count !== undefined && (
                    <Count tone={tab.countTone ?? "neutral"} className={styles.tabCount}>
                      {tab.count}
                    </Count>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabs.some((tab) => tab.content != null) &&
              tabs.map((tab) => (
                <TabsContent key={tab.value} value={tab.value}>
                  {tab.content}
                </TabsContent>
              ))}
          </>
        ) : (
          children
        )}
      </TabsWidthContext>
    </TabsPrimitive.Root>
  );
}
Tabs.displayName = "Tabs";

const tabsListVariants = cva(styles.tabsList, {
  variants: {
    variant: {
      underline: styles.tabsUnderline,
      segmented: styles.tabsSegmented
    }
  },
  defaultVariants: {
    variant: "underline"
  }
});

function TabsList({
  className,
  variant = "underline",
  children,
  onScroll,
  onWheel,
  onWheelCapture,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants> & {
    ref?: React.Ref<React.ComponentRef<typeof TabsPrimitive.List>>;
  }) {
  const { width, orientation } = React.useContext(TabsWidthContext);
  const list = React.useRef<HTMLDivElement | null>(null);
  const [edge, setEdge] = React.useState({ before: false, after: false });
  const wheelCancelled = React.useRef(false);
  const attach = React.useCallback(
    (node: HTMLDivElement | null) => {
      list.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );
  const rect = React.useCallback((active: HTMLElement, node: HTMLElement) => {
    const vertical = node.getAttribute("data-orientation") === "vertical";
    const line = node.dataset.variant === "underline";
    return {
      x: active.offsetLeft,
      y: active.offsetTop,
      width: line && vertical ? node.clientWidth - active.offsetLeft : active.offsetWidth,
      height: line && !vertical ? node.clientHeight - active.offsetTop : active.offsetHeight
    };
  }, []);
  const onMeasure = React.useCallback(
    (node: HTMLElement, active: HTMLElement | null, { reveal, instant }: MeasureContext) => {
      const vertical = node.getAttribute("data-orientation") === "vertical";
      const start = vertical ? node.scrollTop : node.scrollLeft;
      const size = vertical ? node.clientHeight : node.clientWidth;
      const length = vertical ? node.scrollHeight : node.scrollWidth;
      setEdge({ before: start > 1, after: start + size < length - 1 });
      if (!active || !reveal) return;
      const offset = vertical ? active.offsetTop : active.offsetLeft;
      const extent = vertical ? active.offsetHeight : active.offsetWidth;
      const padding = 32;
      const target =
        offset < start + padding
          ? offset - padding
          : offset + extent > start + size - padding
            ? offset + extent - size + padding
            : start;
      const fitsAtStart = offset + extent <= size;
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      node.scrollTo?.({
        [vertical ? "top" : "left"]: target !== start && fitsAtStart ? 0 : Math.max(0, target),
        behavior: instant || reduced ? "instant" : "smooth"
      });
    },
    []
  );
  const { state: indicator, measure } = useMeasuredIndicator({
    listRef: list,
    activeSelector: '[role="tab"][data-state="active"]',
    itemSelector: '[role="tab"]',
    rect,
    onMeasure,
    watch: children
  });
  React.useLayoutEffect(() => {
    const node = list.current;
    if (!node) return undefined;
    const wheel = (event: WheelEvent) => {
      const cancelled = wheelCancelled.current || event.defaultPrevented;
      wheelCancelled.current = false;
      if (cancelled) {
        event.preventDefault();
        return;
      }
      if (
        node.dataset.orientation === "vertical" ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      )
        return;
      const next = Math.max(
        0,
        Math.min(node.scrollWidth - node.clientWidth, node.scrollLeft + event.deltaY)
      );
      if (next !== node.scrollLeft) {
        event.preventDefault();
        node.scrollLeft = next;
      }
    };
    node.addEventListener("wheel", wheel, { passive: false });
    return () => node.removeEventListener("wheel", wheel);
  }, []);
  return (
    <div
      className={styles.tabsTrack}
      data-variant={variant}
      data-width={width}
      data-rule-spans={
        (variant === "underline" && orientation !== "vertical" && UNDERLINE_RULE_SPANS) || undefined
      }
    >
      <TabsPrimitive.List
        ref={attach}
        data-slot="tabs-list"
        data-variant={variant}
        data-width={width}
        data-moving
        data-before={edge.before || undefined}
        data-after={edge.after || undefined}
        data-scroll-fade="x"
        className={cn(tabsListVariants({ variant }), className)}
        onScroll={(event) => {
          measure();
          onScroll?.(event);
        }}
        onFocusCapture={() => measure(true)}
        onWheelCapture={(event) => {
          onWheelCapture?.(event);
          onWheel?.(event);
          wheelCancelled.current = event.defaultPrevented;
        }}
        {...props}
      >
        <SlidingIndicator
          state={indicator}
          className={cn(controlStyles.indicator, styles.tabIndicator)}
        />
        {children}
      </TabsPrimitive.List>
    </div>
  );
}
TabsList.displayName = "TabsList";

function truncateLabel(children: React.ReactNode) {
  const parts: React.ReactNode[] = [];
  let label: React.ReactNode[] = [];
  const flush = () => {
    if (label.length === 0) return;
    const text = label.every((item) => typeof item === "string" || typeof item === "number")
      ? label.join("")
      : undefined;
    parts.push(
      <span key={`label-${parts.length}`} className={styles.tabLabel} title={text}>
        {label}
      </span>
    );
    label = [];
  };
  const flatten = (node: React.ReactNode, path = ""): React.ReactNode[] =>
    React.Children.toArray(node).flatMap((child) => {
      if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return [child];
      if (child.type === React.Fragment)
        return flatten(child.props.children, `${path}${child.key}/`);
      return [path ? React.cloneElement(child, { key: `${path}${child.key}` }) : child];
    });
  for (const child of flatten(children)) {
    if (
      React.isValidElement(child) &&
      (child.type === Count || child.type === Icon || child.type === "svg" || child.type === "img")
    ) {
      flush();
      parts.push(child);
      continue;
    }
    label.push(child);
  }
  flush();
  return parts;
}

function TabsTrigger({
  className,
  ref,
  onPointerDown,
  onFocus,
  onKeyDown,
  onBlur,
  onMouseDown,
  onAuxClick,
  onClose,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger> & {
  /** Renders a close button inside the tab, and closes it on middle click or on Delete or Backspace while the tab has focus. */
  onClose?: () => void;
}) {
  const pressed = React.useRef(false);
  const release = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => release.current?.abort(), []);
  const [pointerFocus, setPointerFocus] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement | null>(null);
  const closable = Boolean(onClose);
  const attach = React.useCallback(
    (node: HTMLButtonElement | null) => {
      trigger.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );
  const close = () => {
    const list = trigger.current?.closest<HTMLElement>('[role="tablist"]');
    onClose?.();
    requestAnimationFrame(() => {
      if (
        !list?.isConnected ||
        (document.activeElement && document.activeElement !== document.body)
      )
        return;
      list.querySelector<HTMLElement>('[role="tab"][data-state="active"]')?.focus();
    });
  };
  const closeButton = closable && (
    <span
      aria-hidden
      data-slot="tabs-close"
      className={styles.tabClose}
      onPointerDown={(event) => {
        event.stopPropagation();
        event.preventDefault();
      }}
      onMouseDown={(event) => {
        event.stopPropagation();
        event.preventDefault();
      }}
      onKeyDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.stopPropagation();
        event.preventDefault();
        close();
      }}
    >
      <Icon name="x" />
    </span>
  );
  return (
    <TabsPrimitive.Trigger
      ref={attach}
      aria-keyshortcuts={closable ? "Delete Backspace" : undefined}
      data-closable={closable || undefined}
      data-slot="tabs-trigger"
      data-pointer-focus={pointerFocus || undefined}
      className={cn(controlStyles.focusOutline, styles.tabTrigger, className)}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        pressed.current = true;
        release.current?.abort();
        const controller = new AbortController();
        release.current = controller;
        const end = () => {
          pressed.current = false;
          controller.abort();
        };
        window.addEventListener("pointerup", end, { signal: controller.signal });
        window.addEventListener("pointercancel", end, { signal: controller.signal });
      }}
      onFocus={(event) => {
        onFocus?.(event);
        setPointerFocus(pressed.current);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        setPointerFocus(false);
        if (!closable || event.defaultPrevented) return;
        if (event.key !== "Delete" && event.key !== "Backspace") return;
        event.preventDefault();
        close();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        setPointerFocus(false);
      }}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        if (closable && event.button === 1) event.preventDefault();
      }}
      onAuxClick={(event) => {
        onAuxClick?.(event);
        if (!closable || event.button !== 1 || event.defaultPrevented) return;
        event.preventDefault();
        close();
      }}
      {...props}
    >
      {!closable ? (
        children
      ) : props.asChild && React.isValidElement<{ children?: React.ReactNode }>(children) ? (
        React.cloneElement(children, undefined, truncateLabel(children.props.children), closeButton)
      ) : (
        <>
          {truncateLabel(children)}
          {closeButton}
        </>
      )}
    </TabsPrimitive.Trigger>
  );
}
TabsTrigger.displayName = "TabsTrigger";

function TabsContent({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      ref={ref}
      data-slot="tabs-content"
      className={cn(styles.tabsContent, className)}
      {...props}
    />
  );
}
TabsContent.displayName = "TabsContent";

export { Tabs, TabsContent, TabsList, tabsListVariants, TabsTrigger };
