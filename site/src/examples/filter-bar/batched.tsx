import { useState } from "react";

import {
  FilterBar,
  type FilterBarField,
  type FilterBarFilter
} from "@infisical/cipher/patterns/filter-bar";
import { Button } from "@infisical/cipher/ui/button";
import { ButtonGroup } from "@infisical/cipher/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@infisical/cipher/ui/dropdown-menu";

const issuers = [
  "Acme Issuing CA G2",
  "Acme Root CA 2026",
  "Settlement Reconciliation Intermediate CA for platform-core.internal"
];
const fields: FilterBarField[] = [
  {
    key: "status",
    label: "Status",
    type: "multi-select",
    options: ["Active", "Expiring", "Expired", "Revoked"].map((status) => ({
      value: status.toLowerCase(),
      label: status
    }))
  },
  {
    key: "issuer",
    label: "Issuer",
    type: "select",
    options: issuers.map((issuer) => ({ value: issuer, label: issuer }))
  },
  {
    key: "algorithm",
    label: "Key algorithm",
    type: "multi-select",
    options: ["RSA 2048", "RSA 4096", "ECDSA P-256", "ECDSA P-384", "ML-DSA-65"].map(
      (algorithm) => ({ value: algorithm, label: algorithm })
    )
  },
  {
    key: "expires",
    label: "Expires",
    type: "date-range",
    defaultMonth: new Date(2026, 11, 1)
  },
  {
    key: "name",
    label: "Common name",
    type: "text",
    placeholder: "Part of a name"
  },
  { key: "metadata", label: "Metadata", type: "key-value", max: 4 }
];

const ViewPicker = ({ name, edited }: { name: string; edited: boolean }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="outline" icon="layers" iconRight="chev-down" className="max-w-80">
        <span className="min-w-0 truncate">{name}</span>
        {edited && (
          <span
            aria-label="Edited"
            role="img"
            className="size-1.5 shrink-0 bg-(--cipher-accent-fg)"
          />
        )}
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start">
      <DropdownMenuItem>All certificates</DropdownMenuItem>
      <DropdownMenuItem>Expiring in 30 days</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

const Inventory = ({
  view,
  saved: initialSaved,
  initial,
  owned,
  caption
}: {
  view: string;
  saved: FilterBarFilter[];
  initial: FilterBarFilter[];
  owned: boolean;
  caption: string;
}) => {
  const [saved, setSaved] = useState(initialSaved);
  const [filters, setFilters] = useState(initial);
  const [search, setSearch] = useState("");
  const edited =
    saved.length !== filters.length ||
    filters.some(
      (filter) => !saved.some((entry) => JSON.stringify(entry) === JSON.stringify(filter))
    );
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <FilterBar
        label="Certificate filters"
        editor="batched"
        fields={fields}
        value={filters}
        onChange={setFilters}
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel="Search certificates"
        view={<ViewPicker name={view} edited={edited} />}
        baseline={saved}
        onRevert={() => setFilters(saved)}
        saveAction={
          owned ? (
            <ButtonGroup label="Save view">
              <Button variant="outline" onClick={() => setSaved(filters)}>
                Save view
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" icon="chev-down" iconOnly>
                    More save options
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Save as new view</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </ButtonGroup>
          ) : (
            <Button variant="outline">Save as view</Button>
          )
        }
        actions={
          <>
            <Button variant="outline" icon="layout-grid" iconOnly>
              Columns
            </Button>
            <Button variant="outline" icon="download" iconOnly>
              Export
            </Button>
          </>
        }
      />
      <figcaption className="text-muted-foreground text-xs">{caption}</figcaption>
    </figure>
  );
};

const expiring: FilterBarFilter[] = [
  { field: "status", values: ["active"] },
  { field: "expires", values: ["2026-12-01", "2026-12-31"] }
];

const stressedSaved: FilterBarFilter[] = [
  { field: "status", values: ["active", "expiring", "revoked"] },
  { field: "issuer", values: [issuers[2]] },
  { field: "algorithm", values: ["RSA 2048", "RSA 4096", "ECDSA P-384", "ML-DSA-65"] },
  { field: "expires", values: ["2026-12-01", "2027-03-31"] },
  { field: "name", values: ["settlement-reconciliation"] },
  { field: "metadata", values: ["team", "payments-platform"] }
];

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-6">
      <Inventory
        view="All certificates"
        saved={[]}
        initial={[]}
        owned={false}
        caption="No filters: the band is hidden"
      />
      <Inventory
        view="Expiring in 30 days"
        saved={expiring}
        initial={[...expiring, { field: "algorithm", values: ["RSA 2048"] }]}
        owned
        caption="A saved view with one filter added: the new chip is outlined, and Revert and Save view show"
      />
      <Inventory
        view="Settlement and payments edge certificates owned by the platform team"
        saved={stressedSaved}
        initial={[
          ...stressedSaved.slice(0, 4),
          { field: "name", values: ["settlement-reconciliation-batch-worker"] },
          {
            field: "metadata",
            values: ["team", "payments-platform", "env", "production", "owner", "sre-oncall"]
          }
        ]}
        owned
        caption="Six filters with long values, two edited: the band wraps and Save view stays at the top"
      />
    </div>
  );
}
