export const formControlSelector =
  ":is(input:not([type=hidden]), textarea, select, [role=combobox], button[role=radio], button[role=checkbox], button[role=switch]):not(:disabled, [aria-disabled=true])";

const tabbableSelector =
  ":is(a[href], button, input:not([type=hidden]), textarea, select, [tabindex], [contenteditable=true]):not(:disabled, [tabindex='-1'])";

/** Marks a control, such as a help button, that an opening overlay never picks as its first focus. */
export const skipAutoFocus = { "data-skip-autofocus": "" } as const;

const candidate = (element: HTMLElement) =>
  element.tabIndex >= 0 &&
  !element.closest("[data-skip-autofocus], [inert]") &&
  element.getClientRects().length > 0;

/**
 * An onOpenAutoFocus handler for overlays: focus lands on the first form control, else the first
 * tabbable element that is not marked with skipAutoFocus, so a help button beside the first label
 * never takes focus and opens its tooltip. With nothing to focus, the overlay itself takes focus. With prefer, the first control inside that element wins,
 * such as a two-pane sheet's main pane over its aside. Focus moves after the overlay's first frame has painted, so
 * finding the control never forces a layout of the page in the frame that opens it.
 */
export function focusFirstControl(event: Event, prefer?: string) {
  if (event.defaultPrevented || !(event.target instanceof HTMLElement)) return;
  const root = event.target;
  event.preventDefault();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (!root.isConnected || root.dataset.state === "closed" || root.contains(document.activeElement))
        return;
      const preferred = prefer ? root.querySelector<HTMLElement>(prefer) : null;
      const find = (container: HTMLElement, selector: string) =>
        Array.from(container.querySelectorAll<HTMLElement>(selector)).find(candidate);
      const first = (container: HTMLElement) =>
        find(container, formControlSelector) ?? find(container, tabbableSelector);
      const target = (preferred && first(preferred)) ?? first(root) ?? root;
      target.focus({ preventScroll: true });
    })
  );
}
