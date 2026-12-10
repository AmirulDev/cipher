import { useState } from "react";

import {
  FilterBar,
  type FilterBarField,
  type FilterBarFilter
} from "@novic-vault/cipher/patterns/filter-bar";
import { QueryInput } from "@novic-vault/cipher/patterns/query-input";

const fields: FilterBarField[] = [
  {
    key: "project",
    label: "Project",
    type: "select",
    options: ["payments-api", "settlement-reconciliation-platform", "web"].map((project) => ({
      value: project,
      label: project
    }))
  },
  {
    key: "event",
    label: "Event",
    type: "multi-select",
    options: ["secret.read", "secret.create", "secret.update", "secret.delete"].map((event) => ({
      value: event,
      label: event
    }))
  },
  {
    key: "environment",
    label: "Environment",
    type: "select",
    options: ["development", "staging", "production"].map((environment) => ({
      value: environment,
      label: environment
    }))
  },
  { key: "path", label: "Secret path", type: "text", placeholder: "/apps/payments" },
  { key: "key", label: "Secret key", type: "text", verb: "is", placeholder: "DATABASE_URL" }
];

const projectOnly = ["environment", "path", "key"];

const warningsFor = (filters: readonly FilterBarFilter[]) =>
  filters.some((filter) => filter.field === "project")
    ? {}
    : Object.fromEntries(
        filters
          .filter((filter) => projectOnly.includes(filter.field))
          .map((filter) => {
            const label = fields.find((field) => field.key === filter.field)?.label;
            return [filter.field, `${label} is ignored without a project. Add a Project filter.`];
          })
      );

const AuditLog = ({
  initial,
  editor,
  query,
  caption
}: {
  initial: FilterBarFilter[];
  editor?: "batched";
  query?: boolean;
  caption: string;
}) => {
  const [filters, setFilters] = useState(initial);
  const warnings = warningsFor(filters);
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <FilterBar
        label="Audit log filters"
        editor={editor}
        fields={fields}
        value={filters}
        onChange={setFilters}
        warnings={warnings}
        query={
          query ? (
            <QueryInput
              label="Audit log query"
              fields={fields}
              value={filters}
              onChange={setFilters}
              warnings={warnings}
            />
          ) : undefined
        }
      />
      <figcaption className="text-muted-foreground text-xs">{caption}</figcaption>
    </figure>
  );
};

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-6">
      <AuditLog
        initial={[
          { field: "project", values: ["payments-api"] },
          { field: "path", values: ["/apps/payments"] }
        ]}
        caption="With a project: no warnings"
      />
      <AuditLog
        initial={[
          { field: "event", values: ["secret.read"] },
          { field: "path", values: ["/apps/payments"] }
        ]}
        caption="Secret path without a project: its chip warns"
      />
      <AuditLog
        editor="batched"
        initial={[
          { field: "event", values: ["secret.read", "secret.update", "secret.delete"] },
          { field: "environment", values: ["production"] },
          { field: "path", values: ["/apps/settlement-reconciliation/batch-workers/eu-central"] },
          { field: "key", values: ["SETTLEMENT_RECONCILIATION_DATABASE_CONNECTION_STRING"] }
        ]}
        caption="Three warned filters with long values in the batched editor"
      />
      <AuditLog
        query
        initial={[
          { field: "event", values: ["secret.read"] },
          { field: "environment", values: ["production"] },
          { field: "path", values: ["/apps/payments"] }
        ]}
        caption="Query mode: warned terms are underlined and the messages show below"
      />
    </div>
  );
}
