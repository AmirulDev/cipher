import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { hueScope } from "./hue";
import { fade, snap, spring } from "./motion";

export const LIST_HIGHLIGHT_ITEM =
  '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], [cmdk-item], [data-sidebar-target], [data-list-item]';
const ACTIVE =
  '[data-highlighted], [cmdk-item][data-selected="true"], [role="option"][data-active]';
const SHOWN_ACTIVE = `[data-highlight-default]:is(${ACTIVE}), [data-list-item]:focus-visible`;
const CURRENT =
  '[data-current], [aria-current="page"], [role="option"][data-state="checked"], [role="menuitemradio"][aria-checked="true"]';
const HOLDS = "[data-holds-current]";
const KEEP_CURRENT = '[data-list-highlight-current="keep"]';
const EXPANDED = '[aria-haspopup]:is([aria-expanded="true"], [data-state="open"])';
const DANGER = '[data-danger], [data-variant="destructive"]';
const KEYS = ["ArrowDown", "ArrowUp", "Home", "End", "PageUp", "PageDown"];
const SETTLE_MS = 120;
const TIP_DELAY_MS = 200;
const TIP_SKIP_MS = 300;
const TIPLESS = "[data-disabled-reason], [data-cipher-tooltip], [data-has-tooltip]";

/** The innermost single-line label in a row that is cut off with an ellipsis. */
const truncatedLabel = (row: HTMLElement) => {
  const cut = [row, ...row.querySelectorAll<HTMLElement>("*")].filter(
    (node) =>
      node.scrollWidth > node.clientWidth + 1 && getComputedStyle(node).textOverflow === "ellipsis"
  );
  return cut.find((node) => !cut.some((other) => other !== node && node.contains(other))) ?? null;
};

type Thumb = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: string;
  danger: boolean;
  hue: number | undefined;
  target: number;
  visible: boolean;
  placed: boolean;
  jump: boolean;
  first: boolean;
};
const hidden: Thumb = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  radius: "0px",
  danger: false,
  hue: undefined,
  target: -1,
  visible: false,
  placed: false,
  jump: true,
  first: true
};

const blocked = (element: HTMLElement) =>
  element.hasAttribute("disabled") ||
  element.getAttribute("aria-disabled") === "true" ||
  (element.hasAttribute("data-disabled") && element.getAttribute("data-disabled") !== "false");

/** Offsets inside the list, through offsetParent, so open animations (scale, translate) never skew them. */
const offsetIn = (element: HTMLElement, list: HTMLElement) => {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = element;
  while (node && node !== list) {
    x += node.offsetLeft;
    y += node.offsetTop;
    const parent = node.offsetParent as HTMLElement | null;
    if (parent && parent !== list && list.contains(parent)) {
      x += parent.clientLeft - parent.scrollLeft;
      y += parent.clientTop - parent.scrollTop;
    }
    node = parent && list.contains(parent) ? parent : null;
  }
  return { x, y };
};

/**
 * Two translucent thumbs per list. The hover thumb follows the pointer and the keyboard's active
 * row and stays on the last row while the pointer is anywhere in the list. A row whose popover,
 * flyout or submenu is open (aria-haspopup with aria-expanded="true" or data-state="open"; a
 * wrapping Tooltip overwrites data-state, so aria-expanded is the reliable signal) pins the hover
 * thumb until it closes, even after the pointer leaves for the popover. The selection thumb
 * rests on the current row and shows only while the hover thumb is hidden, unless the list sits
 * inside data-list-highlight-current="keep": then the selection thumb stays on the current row and
 * the hover thumb never covers it, so the current row looks the same whatever the pointer does.
 * Arrow keys in a field outside the list that names it with aria-controls move the hover thumb
 * too. A row marked data-highlight-default shows the hover thumb while it is the active row,
 * before any key or pointer moves it, so a lone Create row reads as what Enter does. A plain button marked
 * data-list-item is a row too, highlighted while it has keyboard focus. Render it as the list's
 * last child; it measures its parent. While the hovered or keyboard-active row's label is cut off
 * with an ellipsis, tip renders its full text in a pass-through tooltip anchored to that label. A
 * row with data-highlight-hue (degrees) gives the hover thumb that hue's scope while it rests
 * there, so a list can tint one row's hover in its own hue; data-highlight-scope does the same for
 * the selection thumb, so a current row can keep a scope other than the list's.
 */
export function ListHighlight({ tip: Tip }: { tip?: React.ComponentType<{ anchor: HTMLElement }> }) {
  const self = React.useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [hover, setHover] = React.useState<Thumb>(hidden);
  const [selection, setSelection] = React.useState<Thumb>(hidden);
  const [tip, setTip] = React.useState<{ anchor: HTMLElement } | null>(null);
  const tips = React.useRef(Boolean(Tip));
  React.useLayoutEffect(() => {
    tips.current = Boolean(Tip);
  });

  React.useLayoutEffect(() => {
    const list = self.current?.parentElement;
    if (!list) return undefined;
    list.setAttribute("data-list-highlight", "");
    if (getComputedStyle(list).position === "static") list.style.position = "relative";
    const zone =
      (list.closest("[data-radix-popper-content-wrapper]")
        ?.firstElementChild as HTMLElement | null) ?? list;
    let hovered: HTMLElement | null = null;
    let keyboard = false;
    let inside = false;
    let yielded = false;
    let frame = 0;
    let settle = 0;
    let tipTimer = 0;
    let tipClosedAt = 0;
    let wantedTip: HTMLElement | null = null;
    let wantedText: string | null = null;
    let shownTip: HTMLElement | null = null;
    const showTip = (label: HTMLElement | null) => {
      if (shownTip && !label) tipClosedAt = performance.now();
      shownTip = label;
      setTip(label && { anchor: label });
    };
    const offerTip = (label: HTMLElement | null) => {
      const text = label?.textContent ?? null;
      if (label === wantedTip && text === wantedText) return;
      wantedTip = label;
      wantedText = text;
      window.clearTimeout(tipTimer);
      if (!label || shownTip || performance.now() - tipClosedAt < TIP_SKIP_MS) showTip(label);
      else tipTimer = window.setTimeout(() => showTip(label), TIP_DELAY_MS);
    };
    const placed = new Map<
      string,
      { target: HTMLElement; index: number; danger: boolean; hue: number | undefined }
    >();
    const own = (element: Element | null) =>
      element instanceof HTMLElement && element.closest("[data-list-highlight]") === list
        ? element
        : null;
    const shut = (element: HTMLElement) => {
      const blocker = element.closest("[inert], [hidden]");
      return Boolean(blocker && list.contains(blocker));
    };
    const items = () =>
      (
        [...list.querySelectorAll(LIST_HIGHLIGHT_ITEM)].map(own).filter(Boolean) as HTMLElement[]
      ).filter((item) => !shut(item));
    const measureOne = (
      kind: "hover" | "selection",
      target: HTMLElement | null,
      all: HTMLElement[],
      set: React.Dispatch<React.SetStateAction<Thumb>>,
      sync: boolean
    ) => {
      if (!target || !target.isConnected) {
        placed.delete(kind);
        set((current) => (current.visible ? { ...current, visible: false, jump: false } : current));
        return;
      }
      const { x, y } = offsetIn(target, list);
      const width = target.offsetWidth;
      const height = target.offsetHeight;
      const radius = getComputedStyle(target).borderRadius;
      const danger = target.matches(DANGER);
      const hueAttribute = target.getAttribute(
        kind === "hover" ? "data-highlight-hue" : "data-highlight-scope"
      );
      const hue = hueAttribute === null ? undefined : Number(hueAttribute);
      const index = all.indexOf(target);
      const last = placed.get(kind);
      const node = self.current?.querySelector<HTMLElement>(`[data-thumb="${kind}"]`);
      placed.set(kind, { target, index, danger, hue });
      if (
        !sync &&
        node &&
        last?.target === target &&
        last.index === index &&
        last.danger === danger &&
        last.hue === hue
      ) {
        Object.assign(node.style, {
          left: `${x}px`,
          top: `${y}px`,
          width: `${width}px`,
          height: `${height}px`,
          borderRadius: radius
        });
        window.clearTimeout(settle);
        settle = window.setTimeout(() => measure(true), SETTLE_MS);
        return;
      }
      set((current) =>
        current.visible &&
        !current.first &&
        current.x === x &&
        current.y === y &&
        current.width === width &&
        current.height === height &&
        current.radius === radius &&
        current.danger === danger &&
        current.hue === hue &&
        current.target === index
          ? current
          : {
              x,
              y,
              width,
              height,
              radius,
              danger,
              hue,
              target: index,
              visible: true,
              placed: true,
              jump: !current.placed || !current.visible,
              first: !current.placed
            }
      );
    };
    const measure = (sync = false) => {
      cancelAnimationFrame(frame);
      frame = 0;
      const all = items();
      const first = (selector: string) => all.find((item) => item.matches(selector)) ?? null;
      const current = first(CURRENT) ?? first(HOLDS);
      const expanded = first(EXPANDED);
      let hoverTarget: HTMLElement | null = expanded && !blocked(expanded) ? expanded : null;
      if (!hoverTarget && keyboard) hoverTarget = first(ACTIVE) ?? current;
      else if (!hoverTarget && inside && hovered?.isConnected && !shut(hovered))
        hoverTarget = hovered;
      if (!yielded) hoverTarget ??= first(SHOWN_ACTIVE);
      const keep = Boolean(list.closest(KEEP_CURRENT));
      if (keep && hoverTarget === current) hoverTarget = null;
      const tipRow =
        tips.current &&
        hoverTarget &&
        hoverTarget !== expanded &&
        (keyboard ||
          hoverTarget === hovered ||
          hoverTarget.matches("[data-list-item]:focus-visible")) &&
        !blocked(hoverTarget) &&
        !hoverTarget.matches(TIPLESS)
          ? hoverTarget
          : null;
      offerTip(tipRow && truncatedLabel(tipRow));
      measureOne("hover", hoverTarget, all, setHover, sync);
      measureOne("selection", hoverTarget && !keep ? null : current, all, setSelection, sync);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => measure());
    };
    const over = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      inside = true;
      const candidate =
        event.target instanceof Element ? event.target.closest(LIST_HIGHLIGHT_ITEM) : null;
      const item = own(candidate);
      if (item && !blocked(item)) {
        hovered = item;
        keyboard = false;
        yielded = false;
      } else if (candidate && !item) {
        hovered = null;
        keyboard = false;
      }
      schedule();
    };
    const leave = () => {
      inside = false;
      hovered = null;
      if (!list.contains(document.activeElement)) keyboard = false;
      schedule();
    };
    const controls = (target: EventTarget | null) =>
      Boolean(list.id) &&
      target instanceof Element &&
      target.getAttribute("aria-controls") === list.id;
    const key = (event: KeyboardEvent) => {
      if (yielded || !KEYS.includes(event.key)) return;
      if (
        !list.contains(document.activeElement) &&
        !list.contains(event.target as Node) &&
        !list.closest(":focus-within") &&
        !controls(event.target)
      )
        return;
      keyboard = true;
      schedule();
    };
    const focusIn = (event: FocusEvent) => {
      const candidate =
        event.target instanceof Element ? event.target.closest(LIST_HIGHLIGHT_ITEM) : null;
      yielded = Boolean(candidate && !own(candidate));
      if (yielded) keyboard = false;
      if (yielded || candidate?.matches("[data-list-item]:focus-visible")) hovered = null;
      schedule();
    };
    const focusOut = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && list.contains(event.relatedTarget)) return;
      keyboard = false;
      schedule();
    };
    zone.addEventListener("pointerover", over);
    zone.addEventListener("pointerleave", leave);
    zone.addEventListener("focusin", focusIn);
    list.addEventListener("focusout", focusOut);
    list.addEventListener("animationend", schedule);
    list.addEventListener("transitionend", schedule);
    document.addEventListener("keydown", key, true);
    const resize =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => measure());
    const sized = () => [
      list,
      ...items(),
      ...list.querySelectorAll<HTMLElement>('[data-slot="animated-collapse"]')
    ];
    sized().forEach((item) => resize?.observe(item));
    const mutations = new MutationObserver((records) => {
      if (resize && records.some((record) => record.type === "childList")) {
        resize.disconnect();
        sized().forEach((item) => resize.observe(item));
      }
      schedule();
    });
    mutations.observe(list, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        "data-highlighted",
        "data-selected",
        "data-active",
        "data-current",
        "aria-current",
        "data-holds-current",
        "data-highlight-hue",
        "data-highlight-scope",
        "data-state",
        "aria-expanded",
        "aria-checked"
      ]
    });
    measure();
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.clearTimeout(tipTimer);
      zone.removeEventListener("pointerover", over);
      zone.removeEventListener("pointerleave", leave);
      zone.removeEventListener("focusin", focusIn);
      list.removeEventListener("focusout", focusOut);
      list.removeEventListener("animationend", schedule);
      list.removeEventListener("transitionend", schedule);
      document.removeEventListener("keydown", key, true);
      resize?.disconnect();
      mutations.disconnect();
      list.removeAttribute("data-list-highlight");
    };
  }, []);

  const thumb = (state: Thumb, kind: "hover" | "selection") => {
    const scope = state.hue === undefined ? undefined : hueScope(state.hue);
    return (
      <motion.span
        aria-hidden
        data-slot="list-highlight"
        data-thumb={kind}
        data-visible={state.visible || undefined}
        data-target={state.target}
        data-danger={state.danger || undefined}
        data-hue={scope?.["data-hue"]}
        initial={false}
        layout
        layoutDependency={`${state.x},${state.y},${state.width},${state.height}`}
        style={{
          ...scope?.style,
          left: state.x,
          top: state.y,
          width: state.width,
          height: state.height,
          borderRadius: state.radius
        }}
        animate={{ opacity: state.visible ? 1 : 0 }}
        transition={{
          layout: state.jump || reduced ? snap : spring.moderate,
          opacity: reduced || state.first ? snap : fade.enter
        }}
      />
    );
  };
  return (
    <span ref={self} data-slot="list-highlight-layer" style={{ display: "contents" }}>
      {thumb(selection, "selection")}
      {thumb(hover, "hover")}
      {tip && Tip && <Tip anchor={tip.anchor} />}
    </span>
  );
}
