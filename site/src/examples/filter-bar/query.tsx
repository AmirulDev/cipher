import { useState } from "react";

import {
  FilterBar,
  type FilterBarField,
  type FilterBarFilter
} from "@novic-vault/cipher/patterns/filter-bar";
import { QueryInput } from "@novic-vault/cipher/patterns/query-input";
import { ToggleGroup, ToggleGroupItem } from "@novic-vault/cipher/ui/toggle-group";

const fields: FilterBarField[] = [
  {
    key: "actor",
    label: "Actor",
    type: "select",
    options: ["maya@example.com", "sam@example.com", "ci-deployer"].map((actor) => ({
      value: actor,
      label: actor
    }))
  },
  {
    key: "event",
    label: "Event",
    type: "multi-select",
    options: [
      "secret.read",
      "secret.create",
      "secret.update",
      "secret.delete",
      "member.invite",
      "identity.login"
    ].map((event) => ({ value: event, label: event }))
  },
  {
    key: "path",
    label: "Secret path",
    type: "text",
    placeholder: "/apps/payments"
  },
  {
    key: "key",
    label: "Secret key",
    type: "text",
    verb: "is",
    placeholder: "DATABASE_URL"
  },
  { key: "metadata", label: "Metadata", type: "key-value" }
];

const AuditLog = ({
  mode: initialMode,
  initial,
  caption
}: {
  mode: "builder" | "query";
  initial: FilterBarFilter[];
  caption: string;
}) => {
  const [mode, setMode] = useState(initialMode);
  const [filters, setFilters] = useState(initial);
  const [range, setRange] = useState("7d");
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <FilterBar
        label="Audit log filters"
        editor="batched"
        fields={fields}
        value={filters}
        onChange={setFilters}
        query={
          mode === "query" ? (
            <QueryInput
              label="Audit log query"
              fields={fields}
              value={filters}
              onChange={setFilters}
              placeholder="actor:maya@example.com event:secret.read"
            />
          ) : undefined
        }
        view={
          <ToggleGroup
            type="single"
            aria-label="Filter mode"
            value={mode}
            onValueChange={(next) => {
              if (next === "builder" || next === "query") setMode(next);
            }}
          >
            <ToggleGroupItem value="builder">Builder</ToggleGroupItem>
            <ToggleGroupItem value="query">Query</ToggleGroupItem>
          </ToggleGroup>
        }
        actions={
          <ToggleGroup
            type="single"
            aria-label="Time range"
            value={range}
            onValueChange={(next) => next && setRange(next)}
          >
            <ToggleGroupItem value="1h">1h</ToggleGroupItem>
            <ToggleGroupItem value="24h">24h</ToggleGroupItem>
            <ToggleGroupItem value="7d">7d</ToggleGroupItem>
            <ToggleGroupItem value="30d">30d</ToggleGroupItem>
          </ToggleGroup>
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
        mode="builder"
        initial={[{ field: "event", values: ["secret.read", "secret.update"] }]}
        caption="Builder: chips in the band, edited together"
      />
      <AuditLog
        mode="query"
        initial={[]}
        caption="Query with nothing applied: the query field stays in the band"
      />
      <AuditLog
        mode="query"
        initial={[
          { field: "actor", values: ["ci-deployer"] },
          {
            field: "event",
            values: ["secret.read", "secret.create", "secret.update", "secret.delete"]
          },
          {
            field: "path",
            values: ["/apps/payments/settlement-reconciliation/production"]
          },
          {
            field: "key",
            values: ["PAYMENTS_WEBHOOK_SIGNING_SECRET_FOR_THE_LEGACY_CHECKOUT_FLOW"]
          },
          {
            field: "metadata",
            values: ["team", "payments platform", "env", "production"]
          }
        ]}
        caption="Query: the same filters as text. Enter applies; a long query wraps"
      />
    </div>
  );
}
