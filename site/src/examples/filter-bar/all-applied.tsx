import { useState } from "react";

import {
  FilterBar,
  type FilterBarField,
  type FilterBarFilter
} from "@novic-vault/cipher/patterns/filter-bar";
import { Input } from "@novic-vault/cipher/ui/input";

const fields: FilterBarField[] = [
  {
    key: "status",
    label: "Status",
    type: "multi-select",
    options: ["Pending", "Issued", "Rejected", "Failed"].map((status) => ({
      value: status.toLowerCase(),
      label: status
    }))
  },
  {
    key: "profile",
    label: "Profile",
    type: "select",
    options: [
      { value: "web", label: "Web server" },
      { value: "client", label: "Client authentication" }
    ]
  }
];

export default function Example() {
  const [filters, setFilters] = useState<FilterBarFilter[]>([
    { field: "status", values: ["pending", "issued", "failed"] },
    { field: "profile", values: ["web"] }
  ]);
  const [query, setQuery] = useState("");
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <FilterBar
        label="Request filters"
        fields={fields}
        value={filters}
        onChange={setFilters}
        search={
          <Input
            icon="search"
            aria-label="Search requests"
            placeholder="Search requests"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        }
      />
      <figcaption className="text-muted-foreground text-xs">
        {"All fields filtered: the add button says why it is disabled"}
      </figcaption>
    </figure>
  );
}
