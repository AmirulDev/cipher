import { DataTable, type DataTableColumn } from "@novic-vault/cipher/ui/data-table";
import { EmptyState } from "@novic-vault/cipher/ui/empty";

type Secret = { id: string; key: string; path: string };
const secrets: Secret[] = Array.from({ length: 500 }, (_, index) => ({
  id: `secret-${index}`,
  key:
    index % 7 === 0
      ? `PAYMENTS_GATEWAY_WEBHOOK_SIGNING_SECRET_FOR_REGIONAL_FAILOVER_${index + 1}`
      : `SERVICE_TOKEN_${index + 1}`,
  path: index % 5 === 0 ? "/apps/payments/gateway/webhooks/regional-failover" : "/apps/api"
}));
const columns: DataTableColumn<Secret>[] = [
  { id: "key", header: "Key", primary: true, text: (row) => row.key },
  { id: "path", header: "Path", width: 200, dropFirst: true, text: (row) => row.path }
];

function Panel({ rows, caption }: { rows: Secret[]; caption: string }) {
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <div className="flex h-[320px] w-full min-w-0 flex-col gap-3">
        <p className="text-muted-foreground text-xs">{`${rows.length} secrets`}</p>
        <DataTable
          label="Secrets"
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          rowLabel={(row) => row.key}
          height="fill"
          virtual
          empty={<EmptyState size="sm" media="bare" icon="key" title="No secrets in this folder" />}
        />
      </div>
      <figcaption className="text-muted-foreground text-xs">{caption}</figcaption>
    </figure>
  );
}

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <Panel rows={secrets} caption="500 rows fill a 320px flex column below its caption" />
      <Panel rows={[]} caption="Empty" />
    </div>
  );
}
