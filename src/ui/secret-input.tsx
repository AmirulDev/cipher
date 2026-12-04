"use client";

import * as React from "react";

import { useDescendantFlags } from "../lib/descendant-flags";
import { useFieldControlAttributes } from "../lib/field-context";
import { getInvisibleCharacterSummary } from "../lib/invisible-characters";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";
import { fieldBoxFlags, fieldBoxWatch } from "./input";

import geometry from "./button-geometry.module.css";
import controlStyles from "./controls.module.css";
import styles from "./secret-input.module.css";

export const HIDDEN_SECRET_VALUE = "••••••••••••••••";

export type SecretInputProps = Omit<
  React.ComponentProps<"textarea">,
  "value" | "defaultValue" | "onChange" | "rows"
> & {
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  invalid?: boolean;
  trailing?: React.ReactNode;
};

export function SecretInput({
  value,
  onChange,
  multiline = false,
  invalid,
  trailing,
  className,
  onFocus,
  onBlur,
  ref,
  ...props
}: SecretInputProps) {
  const field = useFieldControlAttributes(props);
  const [focused, setFocused] = React.useState(false);
  const warningId = React.useId();
  const invisible = React.useMemo(() => getInvisibleCharacterSummary(value), [value]);
  const [revealed, setRevealed] = React.useState(false);
  const hidden = !revealed && value !== "";
  const masked = hidden && !focused;
  const boxRef = useDescendantFlags<HTMLSpanElement>(fieldBoxFlags, fieldBoxWatch);
  const labelled = Boolean(props["aria-label"] || field.id || field["aria-labelledby"]);
  const trailed = value !== "" || Boolean(trailing);
  return (
    <span
      ref={boxRef}
      data-slot="secret-input"
      data-field-box=""
      data-trailing={trailed || undefined}
      data-size="sm"
      data-multiline={multiline || undefined}
      data-masked={masked || undefined}
      className={cn(controlStyles.field, controlStyles.fieldBox, styles.box, className)}
    >
      <textarea
        ref={ref}
        data-field-control=""
        rows={multiline ? 3 : 1}
        spellCheck={false}
        autoComplete="off"
        aria-label={labelled ? undefined : "Secret value"}
        className={cn(controlStyles.bare, styles.text)}
        {...props}
        {...field}
        aria-invalid={invalid || field["aria-invalid"] || undefined}
        aria-describedby={
          [field["aria-describedby"], invisible.length > 0 ? warningId : undefined]
            .filter(Boolean)
            .join(" ") || undefined
        }
        value={masked ? HIDDEN_SECRET_VALUE : value}
        data-concealed={hidden || undefined}
        onChange={(event) => onChange(event.target.value)}
        onCopy={(event) => {
          if (hidden) event.preventDefault();
          props.onCopy?.(event);
        }}
        onCut={(event) => {
          if (hidden) event.preventDefault();
          props.onCut?.(event);
        }}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
      />
      {trailed && (
        <span className={controlStyles.trailing}>
          {value !== "" && (
            <Button
              type="button"
              variant="ghost"
              iconOnly
              icon={revealed ? "eye-off" : "eye"}
              title={revealed ? "Hide value" : "Show value"}
              aria-pressed={revealed}
              disabled={props.disabled}
              className={geometry.nestedAction}
              onClick={() => setRevealed(!revealed)}
            >
              {revealed ? "Hide value" : "Show value"}
            </Button>
          )}
          {invisible.length > 0 && (
            <>
              <span id={warningId} className="sr-only">
                Contains invisible characters
              </span>
              <HoverCard openDelay={200}>
                <HoverCardTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    iconOnly
                    icon="alert"
                    className={cn(geometry.nestedAction, styles.warning)}
                  >
                    Value contains invisible characters
                  </Button>
                </HoverCardTrigger>
                <HoverCardContent align="end">
                  <span className={styles.warningLine}>
                    This value contains invisible characters that can break it when used:
                  </span>
                  {invisible.map(({ codePoint, label, count }) => (
                    <span key={codePoint} className={styles.warningLine}>
                      {count}x {label} ({codePoint})
                    </span>
                  ))}
                </HoverCardContent>
              </HoverCard>
            </>
          )}
          {trailing}
        </span>
      )}
    </span>
  );
}
