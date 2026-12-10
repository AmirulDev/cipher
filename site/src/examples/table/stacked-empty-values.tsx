import { DataTable, type DataTableColumn } from "@novic-vault/cipher/ui/data-table";

type Token = { id: string; name: string; scope?: string; expires?: string; lastUsed: string };

const rows: Token[] = [
  {
    id: "ci",
    name: "ci-deploy",
    scope: "/app/production",
    expires: "Dec 31, 2026",
    lastUsed: "2h ago"
  },
  { id: "local", name: "local-dev", lastUsed: "Never" },
  {
    id: "payments",
    name: "payments-settlement-reconciliation-worker-production-eu-central",
    scope: "/services/billing/webhooks/provider-callbacks/settlement-reconciliation",
    lastUsed: "Yesterday"
  }
];

const columns: DataTableColumn<Token>[] = [
  { id: "name", header: "Name", primary: true, grow: true, mono: true, text: (row) => row.name },
  { id: "scope", header: "Scope", grow: true, mono: true, render: (row) => row.scope },
  { id: "expires", header: "Expires", width: 120, render: (row) => row.expires },
  { id: "last-used", header: "Last used", width: 112, stack: "meta", text: (row) => row.lastUsed }
];

export default function Example() {
  return (
    <figure className="m-0 flex w-full max-w-[390px] min-w-0 flex-col gap-3">
      <DataTable
        label="Access tokens"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        rowLabel={(row) => row.name}
        stackBelow={600}
      />
      <figcaption className="text-muted-foreground text-xs">
        {"A stacked line with no value is left out, label and all"}
      </figcaption>
    </figure>
  );
}
