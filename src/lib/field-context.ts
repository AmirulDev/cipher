import * as React from "react";

export type FieldControlAttributes = Pick<
  React.AriaAttributes,
  "aria-describedby" | "aria-invalid" | "aria-labelledby"
> & { id?: string };
export const FieldControlContext = React.createContext<FieldControlAttributes>({});
export type FieldErrorMap = Readonly<Record<string, string | undefined>>;
export const FieldErrorsContext = React.createContext<{
  errors: FieldErrorMap;
  clear: (name: string) => void;
} | null>(null);
const FieldEditContext = React.createContext<() => void>(() => {});
export const FieldEditProvider = FieldEditContext.Provider;
/** Returns a callback that clears the surrounding Field's validate error. A control whose value changes without an input or change event inside the Field, such as a pick in a portal, calls it on every value change. */
export function useFieldEdit(): () => void {
  return React.useContext(FieldEditContext);
}
export function useFieldControlAttributes(props: FieldControlAttributes): FieldControlAttributes {
  const field = React.useContext(FieldControlContext);
  return {
    id: props.id ?? field.id,
    "aria-labelledby": props["aria-labelledby"] ?? field["aria-labelledby"],
    "aria-invalid": field["aria-invalid"] || props["aria-invalid"],
    "aria-describedby":
      [field["aria-describedby"], props["aria-describedby"]].filter(Boolean).join(" ") || undefined
  };
}
