import * as React from "react";

import { ActionBarScroller } from "@novic-vault/cipher/lib/action-bar-host";
import { Alert } from "@novic-vault/cipher/ui/alert";
import { Checkbox } from "@novic-vault/cipher/ui/checkbox";
import { ColumnPager, useColumnWindow } from "@novic-vault/cipher/ui/column-window";
import { EnvMark } from "@novic-vault/cipher/ui/data-table";
import { FloatingActionBar } from "@novic-vault/cipher/ui/floating-action-bar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRows
} from "@novic-vault/cipher/ui/table";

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

const stems = [
  "API_BASE_URL",
  "DATABASE_URL",
  "STRIPE_WEBHOOK_SIGNING_SECRET",
  "SENTRY_DSN",
  "EU_WEST_LEGACY_LEDGER_DATABASE_READ_REPLICA_CONNECTION_STRING",
  "REDIS_PASSWORD"
];

const secrets = Array.from({ length: 120 }, (_, index) => ({
  key: `${stems[index % stems.length]}_${String(index + 1).padStart(3, "0")}`,
  missing: (index * 7) % environments.length
}));

export default function StickyHeader() {
  const scroller = React.useRef<HTMLDivElement>(null);
  const [selected, setSelected] = React.useState(() => secrets.slice(20, 23).map((row) => row.key));
  const columnWindow = useColumnWindow({
    total: environments.length,
    columnMinWidth: (width) => (width < 640 ? 88 : 120),
    reserve: (width) => (width < 640 ? 40 + 180 : 40 + 320)
  });
  const visible = columnWindow.slice(environments);
  React.useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 960;
  }, []);
  const allSelected = selected.length === secrets.length;
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <ActionBarScroller
        ref={scroller}
        className="flex h-[560px] w-full min-w-0 flex-col overflow-auto"
      >
        <Alert band tone="info">
          Showing 120 secrets in /payments/api. Scroll the page and the header stays in view.
        </Alert>
        <div className="flex min-h-10 items-center justify-end px-3">
          <ColumnPager columnWindow={columnWindow} label="Environments" shortLabel="Env" />
        </div>
        <Table
          aria-label="Fabricated secrets overview"
          containerClassName="shrink-0"
          raised
          stickyHeader
          columnWindow={columnWindow}
        >
          <TableHeader ground="paper">
            <TableRow>
              <TableHead pin="start" selection>
                <Checkbox
                  aria-label="Select all secrets"
                  checked={allSelected}
                  indeterminate={selected.length > 0 && !allSelected}
                  onCheckedChange={() =>
                    setSelected(allSelected ? [] : secrets.map((row) => row.key))
                  }
                />
              </TableHead>
              <TableHead scope="col" pin="start" pinOffset="var(--cipher-size-row)">
                Key
              </TableHead>
              {visible.map((environment) => (
                <TableHead key={environment} scope="col">
                  {environment}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRows
              count={secrets.length}
              getKey={(index) => secrets[index].key}
              renderRow={(index) => {
                const secret = secrets[index];
                const checked = selected.includes(secret.key);
                return (
                  <TableRow data-state={checked ? "selected" : undefined}>
                    <TableCell pin="start" selection>
                      <Checkbox
                        aria-label={`Select ${secret.key}`}
                        checked={checked}
                        onCheckedChange={() =>
                          setSelected(
                            checked
                              ? selected.filter((key) => key !== secret.key)
                              : [...selected, secret.key]
                          )
                        }
                      />
                    </TableCell>
                    <TableCell pin="start" pinOffset="var(--cipher-size-row)">
                      <code className="block max-w-[140px] truncate sm:max-w-[260px]">
                        {secret.key}
                      </code>
                    </TableCell>
                    {visible.map((environment) => (
                      <TableCell key={environment}>
                        <EnvMark
                          env={environment}
                          present={environments.indexOf(environment) !== secret.missing}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                );
              }}
            />
          </TableBody>
        </Table>
        <FloatingActionBar
          count={selected.length}
          total={secrets.length}
          onSelectAll={() => setSelected(secrets.map((row) => row.key))}
          onClear={() => setSelected([])}
          actions={[
            { label: "Delete", icon: "trash", danger: true, onClick: () => setSelected([]) }
          ]}
        />
      </ActionBarScroller>
      <figcaption className="text-muted-foreground text-xs">
        {
          "Sticky header: 120 rows scrolled down, the header pinned under the scroll area's top with pinned key columns, paged environments and the bulk action bar open"
        }
      </figcaption>
    </figure>
  );
}
