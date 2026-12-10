import { ColumnPager, useColumnWindow } from "@novic-vault/cipher/ui/column-window";
import { DataTable, type DataTableColumn, EnvMark } from "@novic-vault/cipher/ui/data-table";
import { EmptyState } from "@novic-vault/cipher/ui/empty";

type Secret = { id: string; name: string; present: number[] };

const environments = [
  "Development",
  "Staging",
  "Production",
  "QA",
  "UAT",
  "Sandbox",
  "Performance",
  "DR eu-west",
  "Preview"
];

const typical: Secret[] = [
  { id: "base-url", name: "API_BASE_URL", present: [0, 1, 2] },
  { id: "db-password", name: "APP_DB_PASSWORD", present: [0, 2] },
  { id: "stripe", name: "STRIPE_WEBHOOK_SECRET", present: [0, 1, 2] },
  { id: "sentry", name: "SENTRY_DSN", present: [2] }
];

const stressed: Secret[] = [
  {
    id: "signing",
    name: "PARTNER_SETTLEMENT_RECONCILIATION_WEBHOOK_SIGNING_SECRET",
    present: [0, 1, 2, 3, 4, 6, 7]
  },
  {
    id: "replica",
    name: "EU_WEST_LEGACY_LEDGER_DATABASE_READ_REPLICA_CONNECTION_STRING",
    present: [0, 1, 2, 3, 4, 5, 6]
  },
  {
    id: "fx-secondary",
    name: "SETTLEMENT_FX_RATE_PROVIDER_API_KEY_SECONDARY_FALLBACK",
    present: [0, 1, 2, 3, 4, 5, 7, 8]
  },
  {
    id: "fx-primary",
    name: "SETTLEMENT_FX_RATE_PROVIDER_API_KEY_PRIMARY_FALLBACK",
    present: [0, 1, 2, 3, 4, 5, 6, 7]
  },
  { id: "passphrase", name: "PARTNER_SFTP_PRIVATE_KEY_PASSPHRASE", present: [0, 2, 3, 4, 5, 6, 7, 8] },
  { id: "bucket", name: "LEDGER_EXPORT_S3_BUCKET", present: [0, 1, 3, 4, 5, 6, 7, 8] }
];

const narrow = (width: number) => width < 640;

function EnvironmentTable({
  width,
  envs,
  rows
}: {
  width: number;
  envs: readonly string[];
  rows: readonly Secret[];
}) {
  const columnWindow = useColumnWindow({
    total: envs.length,
    columnMinWidth: (size) => (narrow(size) ? 80 : 112),
    reserve: (size) => (narrow(size) ? 40 + 196 + 40 : 40 + 260 + 80)
  });
  const columns: DataTableColumn<Secret>[] = [
    {
      id: "name",
      header: "Name",
      primary: true,
      mono: true,
      grow: true,
      wrap: 2,
      text: (row) => row.name
    },
    ...envs.map(
      (env, index): DataTableColumn<Secret> => ({
        id: env,
        header: env,
        render: (row) => <EnvMark env={env} present={row.present.includes(index)} />
      })
    )
  ];
  return (
    <div className="flex min-w-0 flex-col gap-2" style={{ width, maxWidth: "100%" }}>
      <div className="flex min-h-8 items-center justify-between gap-2">
        <span className="text-muted-foreground truncate text-xs">{`${width}px`}</span>
        {rows.length > 0 && (
          <ColumnPager columnWindow={columnWindow} label="Environments" shortLabel="Env" />
        )}
      </div>
      <DataTable
        label={`Secrets at ${width}px`}
        rows={rows}
        columns={columns}
        columnWindow={columnWindow}
        getRowId={(row) => row.id}
        rowLabel={(row) => row.name}
        selectable
        rowActions={{
          inline: [
            {
              label: (row) => `Copy ${row.name}`,
              icon: "copy",
              onSelect: (row) => navigator.clipboard?.writeText(row.name)
            }
          ]
        }}
        empty={<EmptyState size="sm" media="bare" icon="key" title="No secrets yet" />}
      />
    </div>
  );
}

const states = [
  {
    label: "Empty: with no rows to compare, the page leaves the pager out",
    envs: environments.slice(0, 3),
    rows: []
  },
  {
    label: "Typical: three environments page one at a time at 390px and all fit at 768px",
    envs: environments.slice(0, 3),
    rows: typical
  },
  {
    label:
      "Stressed: nine environments page in blocks, and long names wrap to two lines before they truncate",
    envs: environments,
    rows: stressed
  }
];

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      {states.map((state) => (
        <figure key={state.label} className="m-0 flex w-full min-w-0 flex-col gap-3">
          <div className="flex w-full min-w-0 flex-wrap items-start gap-6">
            <EnvironmentTable width={390} envs={state.envs} rows={state.rows} />
            <EnvironmentTable width={768} envs={state.envs} rows={state.rows} />
          </div>
          <figcaption className="text-muted-foreground text-xs">{state.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
