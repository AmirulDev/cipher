import * as React from "react";
import type { FilterBarField, FilterBarFilter } from "./filter-bar";
export type QueryError = {
    start: number;
    end: number;
    message: string;
};
/** The query text for a filter value, in the syntax parseQuery reads. */
export declare const formatQuery: (fields: readonly FilterBarField[], value: readonly FilterBarFilter[]) => string;
/** Reads field:value terms separated by spaces. Lists take commas, dates take <date or >date, ranges take from..to and key-value fields take key=value. The first problem comes back with its place in the text. */
export declare const parseQuery: (fields: readonly FilterBarField[], text: string) => {
    value: FilterBarFilter[];
} | {
    error: QueryError;
};
export type QueryInputProps = {
    /** The accessible name of the query field. */
    label: string;
    fields: readonly FilterBarField[];
    value: readonly FilterBarFilter[];
    /** Called once per Enter or Apply with the parsed filters, never while typing. */
    onChange: (value: FilterBarFilter[]) => void;
    placeholder?: string;
};
export declare function QueryInput({ label, fields, value, onChange, placeholder }: QueryInputProps): React.JSX.Element;
