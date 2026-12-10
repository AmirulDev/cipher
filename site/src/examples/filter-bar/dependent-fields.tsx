import { useState } from "react";

import {
  FilterBar,
  type FilterBarField,
  type FilterBarFilter
} from "@novic-vault/cipher/patterns/filter-bar";

const sources = [
  {
    value: "github-acme",
    label: "GitHub: acme",
    resources: ["acme/payments-api", "acme/web", "acme/infrastructure"]
  },
  {
    value: "gitlab-platform",
    label: "GitLab: platform-engineering/settlement-reconciliation",
    resources: [
      "platform-engineering/settlement-reconciliation/batch-workers",
      "platform-engineering/settlement-reconciliation/ledger-exporter"
    ]
  },
  { value: "bitbucket-ops", label: "Bitbucket: ops", resources: ["ops/runbooks", "ops/terraform"] }
];

const fieldsFor = (filters: readonly FilterBarFilter[]): FilterBarField[] => {
  const picked = filters.find((filter) => filter.field === "source")?.values[0];
  const selected = filters.find((filter) => filter.field === "resource")?.values ?? [];
  const resources = sources.flatMap((source) =>
    source.resources
      .filter((resource) => !picked || source.value === picked || selected.includes(resource))
      .map((resource) => ({ value: resource, label: resource, group: source.label }))
  );
  return [
    {
      key: "source",
      label: "Data source",
      type: "select",
      options: sources.map(({ value, label }) => ({ value, label }))
    },
    { key: "resource", label: "Resource", type: "multi-select", options: resources },
    {
      key: "severity",
      label: "Severity",
      type: "multi-select",
      options: ["Critical", "High", "Medium", "Low"].map((severity) => ({
        value: severity.toLowerCase(),
        label: severity
      }))
    }
  ];
};

const Findings = ({ initial, caption }: { initial: FilterBarFilter[]; caption: string }) => {
  const [filters, setFilters] = useState(initial);
  const [draft, setDraft] = useState<FilterBarFilter[] | null>(null);
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <FilterBar
        label="Finding filters"
        editor="batched"
        fields={fieldsFor(draft ?? filters)}
        value={filters}
        onChange={setFilters}
        onDraftChange={setDraft}
      />
      <figcaption className="text-muted-foreground text-xs">{caption}</figcaption>
    </figure>
  );
};

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-6">
      <Findings initial={[]} caption="No filters: every source's resources are offered, grouped" />
      <Findings
        initial={[
          { field: "source", values: ["github-acme"] },
          { field: "resource", values: ["acme/payments-api"] }
        ]}
        caption="A data source picked: only its resources are offered"
      />
      <Findings
        initial={[
          { field: "source", values: ["gitlab-platform"] },
          {
            field: "resource",
            values: [
              "platform-engineering/settlement-reconciliation/batch-workers",
              "platform-engineering/settlement-reconciliation/ledger-exporter"
            ]
          },
          { field: "severity", values: ["critical", "high"] }
        ]}
        caption="Long source and resource names"
      />
    </div>
  );
}
