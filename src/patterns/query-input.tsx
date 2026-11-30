import * as React from "react";

import { Button } from "../ui/button";
import { Icon } from "../ui/icon";
import type { FilterBarField, FilterBarFilter } from "./filter-bar";

import styles from "./query-input.module.css";

export type QueryError = { start: number; end: number; message: string };

const quote = (value: string) =>
  /^[^\s,="\\]+$/.test(value) ? value : `"${value.replace(/["\\]/g, "\\$&")}"`;

const unquote = (value: string) =>
  value.startsWith('"') && value.endsWith('"') && value.length > 1
    ? value.slice(1, -1).replace(/\\(["\\])/g, "$1")
    : value;

const splitOutside = (text: string, separator: string) => {
  const parts: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const character = text[i];
    if (character === "\\" && quoted && i + 1 < text.length) {
      current += character + text[++i];
      continue;
    }
    if (character === '"') quoted = !quoted;
    if (character === separator && !quoted) {
      parts.push(current);
      current = "";
    } else current += character;
  }
  parts.push(current);
  return parts;
};

const tokens = (text: string) => {
  const found: { text: string; start: number; end: number }[] = [];
  let start = -1;
  let quoted = -1;
  for (let i = 0; i <= text.length; i++) {
    const character = text[i];
    if (character === "\\" && quoted >= 0 && i + 1 < text.length) {
      i++;
      continue;
    }
    if (character === '"') quoted = quoted >= 0 ? -1 : i;
    if (character === undefined && quoted >= 0)
      return { found, unclosed: { start: quoted, end: text.length } };
    const space = character === undefined || (/\s/.test(character) && quoted < 0);
    if (space && start >= 0) {
      found.push({ text: text.slice(start, i), start, end: i });
      start = -1;
    } else if (!space && start < 0) start = i;
  }
  return { found, unclosed: null };
};

const calendarDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};

const fieldNamed = (fields: readonly FilterBarField[], name: string) =>
  fields.find(
    (entry) =>
      entry.key.toLowerCase() === name || entry.label.toLowerCase().replace(/\s+/g, "") === name
  );

const listed = (values: readonly string[]) =>
  values.length > 6
    ? `${values.slice(0, 6).join(", ")} and ${values.length - 6} more`
    : values.join(", ");

/** The query text for a filter value, in the syntax parseQuery reads. */
export const formatQuery = (fields: readonly FilterBarField[], value: readonly FilterBarFilter[]) =>
  value
    .flatMap((filter) => {
      const field = fields.find((entry) => entry.key === filter.field);
      if (!field || !filter.values.length) return [];
      let text: string;
      if (field.type === "date")
        text = `${filter.operator === "after" ? ">" : "<"}${filter.values[0]}`;
      else if (field.type === "date-range") text = filter.values.slice(0, 2).join("..");
      else if (field.type === "key-value")
        text = Array.from(
          { length: Math.floor(filter.values.length / 2) },
          (_, index) => `${quote(filter.values[index * 2])}=${quote(filter.values[index * 2 + 1])}`
        ).join(",");
      else text = filter.values.map(quote).join(",");
      return [`${field.key}:${text}`];
    })
    .join(" ");

/** Reads field:value terms separated by spaces. Lists take commas, dates take <date or >date, ranges take from..to and key-value fields take key=value. The first problem comes back with its place in the text. */
export const parseQuery = (
  fields: readonly FilterBarField[],
  text: string
): { value: FilterBarFilter[] } | { error: QueryError } => {
  const value: FilterBarFilter[] = [];
  const names = fields.map((field) => field.key);
  const { found, unclosed } = tokens(text);
  if (unclosed)
    return { error: { ...unclosed, message: "Close the quote, or escape it with a backslash." } };
  for (const token of found) {
    const fail = (message: string) => ({
      error: { start: token.start, end: token.end, message }
    });
    const colon = token.text.indexOf(":");
    if (colon <= 0) return fail(`Write each filter as field:value. Fields: ${listed(names)}.`);
    const name = token.text.slice(0, colon).toLowerCase();
    const raw = token.text.slice(colon + 1);
    const failValue = (message: string) => ({
      error: { start: token.start + colon + 1, end: token.end, message }
    });
    const field = fieldNamed(fields, name);
    if (!field)
      return fail(
        `There's no field called ${token.text.slice(0, colon)}. Fields: ${listed(names)}.`
      );
    if (value.some((filter) => filter.field === field.key))
      return fail(`${field.key} appears twice. Put its values in one term, separated by commas.`);
    if (!raw) return fail(`${field.key} needs a value.`);
    const rawParts = splitOutside(raw, ",");
    const parts = rawParts.map(unquote);
    const failPart = (index: number, message: string) => {
      const start =
        token.start +
        colon +
        1 +
        rawParts.slice(0, index).reduce((sum, part) => sum + part.length + 1, 0);
      return { error: { start, end: start + rawParts[index].length, message } };
    };
    if (field.type === "select" || field.type === "multi-select") {
      if (field.type === "select" && parts.length > 1)
        return failValue(`${field.key} takes one value.`);
      const values: string[] = [];
      for (const [index, part] of parts.entries()) {
        const option = field.options.find(
          (entry) =>
            entry.value.toLowerCase() === part.toLowerCase() ||
            entry.label.toLowerCase() === part.toLowerCase()
        );
        if (!option && !field.onSearch)
          return failPart(
            index,
            `${field.key} can't be ${part}. Valid values: ${listed(field.options.map((entry) => entry.value))}.`
          );
        values.push(option?.value ?? part);
      }
      value.push({ field: field.key, values });
    } else if (field.type === "date") {
      const match = /^([<>])(\d{4}-\d{2}-\d{2})$/.exec(raw);
      if (!match)
        return failValue(`Write ${field.key} as <2026-01-31 for before or >2026-01-31 for after.`);
      if (!calendarDate(match[2])) return failValue(`${match[2]} isn't a date.`);
      value.push({
        field: field.key,
        operator: match[1] === ">" ? "after" : "before",
        values: [match[2]]
      });
    } else if (field.type === "date-range") {
      const match = /^(\d{4}-\d{2}-\d{2})\.\.(\d{4}-\d{2}-\d{2})$/.exec(raw);
      if (!match) return failValue(`Write ${field.key} as 2026-01-01..2026-01-31.`);
      const invalid = [match[1], match[2]].find((date) => !calendarDate(date));
      if (invalid) return failValue(`${invalid} isn't a date.`);
      const [from, to] = [match[1], match[2]].sort();
      value.push({ field: field.key, values: [from, to] });
    } else if (field.type === "key-value") {
      const values: string[] = [];
      for (const [index, part] of rawParts.entries()) {
        const [key, ...rest] = splitOutside(part, "=");
        const pair = [unquote(key), unquote(rest.join("="))];
        if (!rest.length || !pair[0] || !pair[1])
          return failPart(index, `Write ${field.key} as key=value, with commas between pairs.`);
        values.push(...pair);
      }
      if (field.max !== undefined && values.length / 2 > field.max)
        return failValue(`${field.key} takes at most ${field.max} pairs.`);
      value.push({ field: field.key, values });
    } else value.push({ field: field.key, values: [unquote(raw)] });
  }
  return { value };
};

export type QueryInputProps = {
  /** The accessible name of the query field. */
  label: string;
  fields: readonly FilterBarField[];
  value: readonly FilterBarFilter[];
  /** Called once per Enter or Apply with the parsed filters, never while typing. */
  onChange: (value: FilterBarFilter[]) => void;
  placeholder?: string;
  /** A message per field key for a filter that applies but needs attention, such as the warnings passed to FilterBar. Its terms get a warn underline and the messages show below the field. */
  warnings?: Readonly<Partial<Record<string, string>>>;
};

export function QueryInput({
  label,
  fields,
  value,
  onChange,
  placeholder,
  warnings
}: QueryInputProps) {
  const applied = formatQuery(fields, value);
  const [text, setText] = React.useState(applied);
  const [synced, setSynced] = React.useState(applied);
  const [error, setError] = React.useState<QueryError | null>(null);
  if (applied !== synced) {
    setSynced(applied);
    setText(applied);
    setError(null);
  }
  const errorId = React.useId();
  const warningId = React.useId();
  const warned = error
    ? []
    : tokens(text).found.flatMap((token) => {
        const colon = token.text.indexOf(":");
        const key =
          colon > 0 ? fieldNamed(fields, token.text.slice(0, colon).toLowerCase())?.key : undefined;
        const message = key && warnings?.[key];
        return message ? [{ ...token, key, message }] : [];
      });
  const warningMessages = [...new Map(warned.map((token) => [token.key, token.message])).values()];
  let mirror: React.ReactNode = text || <span className={styles.placeholder}>{placeholder}</span>;
  if (error)
    mirror = (
      <>
        {text.slice(0, error.start)}
        <span className={styles.bad}>{text.slice(error.start, error.end)}</span>
        {text.slice(error.end)}
      </>
    );
  else if (warned.length)
    mirror = warned.map((token, index) => (
      <React.Fragment key={token.start}>
        {text.slice(index ? warned[index - 1].end : 0, token.start)}
        <span className={styles.warn}>{token.text}</span>
        {index === warned.length - 1 && text.slice(token.end)}
      </React.Fragment>
    ));
  const dirty = text.trim() !== applied;
  const submit = () => {
    const result = parseQuery(fields, text);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setError(null);
    const next = formatQuery(fields, result.value);
    setText(next);
    if (next !== applied) onChange(result.value);
  };

  return (
    <div className={styles.root} data-slot="query-input">
      <div className={styles.box} data-invalid={error ? "" : undefined}>
        <div className={styles.mirror} aria-hidden>
          {mirror}
          {"\u200b"}
        </div>
        <textarea
          className={styles.text}
          rows={1}
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : warningMessages.length ? warningId : undefined}
          placeholder={placeholder}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          value={text}
          onChange={(event) => {
            setText(event.target.value.replace(/\r?\n/g, " "));
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            } else if (event.key === "Escape" && dirty) {
              event.preventDefault();
              setText(applied);
              setError(null);
            }
          }}
        />
        {dirty && (
          <Button variant="ghost" size="xs" className={styles.apply} onClick={submit}>
            Apply
          </Button>
        )}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          {error.message}
        </p>
      )}
      {warningMessages.length > 0 && (
        <ul id={warningId} className={styles.warnings}>
          {warningMessages.map((message) => (
            <li key={message}>
              <Icon name="alert" className="cipher-lead-line" />
              {message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
