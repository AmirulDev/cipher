import * as React from "react";

import { assignRef, useDescendantFlags } from "../lib/descendant-flags";
import { useFieldControlAttributes, useFieldEdit } from "../lib/field-context";
import { cn } from "../lib/utils";
import { type FieldWidth, fieldBoxFlags, fieldBoxWatch } from "./input";

import controlStyles from "./controls.module.css";
import styles from "./time-input.module.css";

type Segment = "hour" | "minute" | "period";
type Parts = { hour?: number; minute?: number; pm: boolean };

const pastedTime = /^\s*(\d{1,2})[:.h]?(\d{2})(?::\d{2}(?:\.\d+)?)?\s*(?:([ap])\.?m?\.?)?\s*$/i;

const pad = (value: number) => String(value).padStart(2, "0");

const parse = (value: string): Parts => {
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
  const hour = Number(match?.[1]);
  const minute = Number(match?.[2]);
  if (!match || hour > 23 || minute > 59) return { pm: false };
  return { hour, minute, pm: hour >= 12 };
};

const format = ({ hour, minute }: Parts) =>
  hour === undefined || minute === undefined ? "" : `${pad(hour)}:${pad(minute)}`;

const localeTime = (locale: string | undefined, hourCycle: 12 | 24 | undefined) => {
  const formatter = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: hourCycle && (hourCycle === 12 ? "h12" : "h23")
  });
  const parts = (hour: number) => formatter.formatToParts(new Date(2000, 0, 1, hour));
  const dayPeriod = (hour: number) =>
    parts(hour).find((part) => part.type === "dayPeriod")?.value ?? (hour < 12 ? "AM" : "PM");
  const order = parts(13).map((part) => part.type);
  const cycle = formatter.resolvedOptions().hourCycle;
  return {
    twelve: cycle === "h11" || cycle === "h12",
    periodFirst:
      order.indexOf("dayPeriod") > -1 && order.indexOf("dayPeriod") < order.indexOf("hour"),
    periods: [dayPeriod(1), dayPeriod(13)] as const
  };
};

export type TimeInputProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "onChange" | "defaultValue" | "children"
> & {
  /** The time of day as 24-hour "HH:mm", the value a native time input carries, or "" when empty. */
  value: string;
  /** Called with "HH:mm" once the hour and minute are both set, and with "" when either is cleared. */
  onChange: (value: string) => void;
  /** 12 shows an hour from 1 to 12 and a day period, 24 an hour from 00 to 23. Defaults to the locale's clock. */
  hourCycle?: 12 | 24;
  /** A BCP 47 locale for the hour cycle, the day period labels and the segment order. Defaults to the browser's. */
  locale?: string;
  size?: "xs" | "sm" | "md" | "lg";
  /** A fixed token width that doesn't shrink: xs fits a 24-hour time, sm a 12-hour one. Unset fills the row. */
  width?: FieldWidth;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  ref?: React.Ref<HTMLInputElement>;
};

export function TimeInput({
  value,
  onChange,
  hourCycle,
  locale,
  size = "sm",
  width,
  invalid,
  disabled,
  readOnly,
  className,
  id,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ref,
  ...props
}: TimeInputProps) {
  const field = useFieldControlAttributes({
    id,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    "aria-invalid": ariaInvalid
  });
  const fieldEdit = useFieldEdit();
  const clock = React.useMemo(() => localeTime(locale, hourCycle), [locale, hourCycle]);
  const { twelve } = clock;
  const [parts, setParts] = React.useState(() => parse(value));
  const [synced, setSynced] = React.useState(value);
  if (value !== synced) {
    setSynced(value);
    setParts(parse(value));
  }
  const typed = React.useRef<{ segment?: Segment; text: string }>({ text: "" });
  const refs = React.useRef<Partial<Record<Segment, HTMLInputElement | null>>>({});
  const boxRef = useDescendantFlags<HTMLDivElement>(fieldBoxFlags, fieldBoxWatch);
  const order: Segment[] = twelve
    ? clock.periodFirst
      ? ["period", "hour", "minute"]
      : ["hour", "minute", "period"]
    : ["hour", "minute"];
  const locked = disabled || readOnly;
  const longestPeriod = clock.periods.reduce((longest, label) =>
    label.length > longest.length ? label : longest
  );

  const commit = (next: Parts) => {
    setParts(next);
    fieldEdit();
    const text = format(next);
    if (text === synced) return;
    setSynced(text);
    onChange(text);
  };
  const focus = (segment: Segment | undefined) => {
    typed.current = { text: "" };
    if (segment) refs.current[segment]?.focus();
  };
  const step = (segment: Segment) => order[order.indexOf(segment) + 1];
  const back = (segment: Segment) => order[order.indexOf(segment) - 1];
  const withHour = (next: Partial<Parts>) => {
    const pm = next.pm ?? parts.pm;
    const hour = next.hour ?? parts.hour;
    return {
      ...parts,
      ...next,
      pm,
      hour: hour === undefined ? undefined : (hour % 12) + (pm ? 12 : 0)
    };
  };
  const shift = (segment: Segment, delta: number) => {
    if (segment === "period") return commit(withHour({ pm: !parts.pm }));
    if (segment === "minute")
      return commit({
        ...parts,
        minute: ((parts.minute ?? (delta > 0 ? -1 : 0)) + delta + 60) % 60
      });
    const hour = ((parts.hour ?? (delta > 0 ? -1 : 0)) + delta + 24) % 24;
    commit({ ...parts, hour, pm: hour >= 12 });
  };
  const type = (segment: Segment, digit: string) => {
    if (segment === "period") return;
    const max = segment === "minute" ? 59 : twelve ? 12 : 23;
    const previous = typed.current.segment === segment ? typed.current.text : "";
    const text = Number(previous + digit) > max ? digit : previous + digit;
    typed.current = { segment, text };
    const amount = Number(text);
    if (segment === "minute") commit({ ...parts, minute: amount });
    else if (twelve) commit(withHour({ hour: amount }));
    else commit({ ...parts, hour: amount, pm: amount >= 12 });
    if (text.length === 2 || amount * 10 > max) focus(step(segment));
  };
  const clear = (segment: Segment) => {
    typed.current = { text: "" };
    if (segment === "period") return;
    commit({ ...parts, [segment]: undefined });
  };
  const display = (segment: Segment) => {
    if (segment === "period") return clock.periods[parts.pm ? 1 : 0];
    const amount = parts[segment];
    if (amount === undefined) return "";
    return pad(segment === "hour" && twelve ? amount % 12 || 12 : amount);
  };
  const labels: Record<Segment, string> = { hour: "Hours", minute: "Minutes", period: "AM/PM" };

  return (
    <div
      ref={boxRef}
      role="group"
      data-slot="time-input"
      data-size={size}
      data-width={width}
      data-field-box=""
      className={cn(controlStyles.field, controlStyles.fieldBox, styles.timeInput, className)}
      aria-labelledby={field["aria-labelledby"]}
      {...props}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        focus(
          order.find((segment) => segment !== "period" && parts[segment] === undefined) ??
            order[0]
        );
      }}
      onPaste={(event) => {
        props.onPaste?.(event);
        if (locked) return;
        const match = pastedTime.exec(event.clipboardData.getData("text"));
        if (!match) return;
        event.preventDefault();
        const hour = Number(match[1]);
        const minute = Number(match[2]);
        if (hour > 23 || minute > 59) return;
        typed.current = { text: "" };
        const pm = match[3] ? match[3].toLowerCase() === "p" : undefined;
        commit(
          pm === undefined || hour > 12
            ? { hour, minute, pm: hour >= 12 }
            : { hour: (hour % 12) + (pm ? 12 : 0), minute, pm }
        );
      }}
    >
      {order.map((segment, index) => (
        <React.Fragment key={segment}>
          {index > 0 && (
            <span
              aria-hidden="true"
              className={styles.separator}
              data-period={segment === "period" || order[index - 1] === "period" || undefined}
            >
              {segment === "minute" ? ":" : ""}
            </span>
          )}
          <span className={styles.slot}>
            <span aria-hidden="true" className={styles.sizer}>
              {segment === "period" ? longestPeriod : "00"}
            </span>
            <input
              ref={(element) => {
                refs.current[segment] = element;
                if (segment === "hour") assignRef(ref, element);
              }}
              id={segment === "hour" ? field.id : undefined}
              type="text"
              inputMode={segment === "period" ? "text" : "numeric"}
              autoComplete="off"
              spellCheck={false}
              data-field-control=""
              data-segment={segment}
              data-placeholder={(segment === "period" && parts.hour === undefined) || undefined}
              className={cn(controlStyles.bare, styles.segment)}
              value={display(segment)}
              placeholder={segment === "period" ? undefined : "--"}
              disabled={disabled}
              readOnly={readOnly}
              aria-label={labels[segment]}
              aria-invalid={invalid || field["aria-invalid"] || undefined}
              aria-describedby={field["aria-describedby"]}
              onFocus={() => {
                typed.current = { text: "" };
              }}
              onChange={(event) => {
                if (locked) return;
                const native = event.nativeEvent as InputEvent;
                if (native.inputType?.startsWith("delete")) return clear(segment);
                const key = native.data?.slice(-1) ?? "";
                if (event.target.value === key) typed.current = { text: "" };
                if (/\d/.test(key)) return type(segment, key);
                if (segment === "period" && /[ap]/i.test(key))
                  return commit(withHour({ pm: key.toLowerCase() === "p" }));
                if (/[:.\s]/.test(key)) focus(step(segment));
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" && step(segment)) {
                  event.preventDefault();
                  focus(step(segment));
                } else if (event.key === "ArrowLeft" && back(segment)) {
                  event.preventDefault();
                  focus(back(segment));
                } else if ((event.key === "ArrowUp" || event.key === "ArrowDown") && !locked) {
                  event.preventDefault();
                  typed.current = { text: "" };
                  shift(segment, event.key === "ArrowUp" ? 1 : -1);
                } else if ((event.key === "Backspace" || event.key === "Delete") && !locked) {
                  event.preventDefault();
                  typed.current = { text: "" };
                  if (segment !== "period" && parts[segment] !== undefined) clear(segment);
                  else if (event.key === "Backspace") focus(back(segment));
                }
              }}
            />
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}
TimeInput.displayName = "TimeInput";
