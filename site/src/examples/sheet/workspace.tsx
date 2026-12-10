import { Button } from "@novic-vault/cipher/ui/button";
import { DataTable, type DataTableColumn } from "@novic-vault/cipher/ui/data-table";
import { EmptyState } from "@novic-vault/cipher/ui/empty";
import * as UI from "@novic-vault/cipher/ui/sheet";

type Command = {
  id: string;
  time: string;
  user: string;
  host: string;
  command: string;
  directory: string;
  exitCode: number;
  duration: string;
  bytes: string;
};

const commands: Command[] = [
  {
    id: "1",
    time: "14:02:11",
    user: "deploy",
    host: "prod-db-01",
    command: "psql -c 'select count(*) from orders'",
    directory: "/home/deploy",
    exitCode: 0,
    duration: "0.4s",
    bytes: "1.2 KB"
  },
  {
    id: "2",
    time: "14:02:48",
    user: "deploy",
    host: "prod-db-01",
    command: "tail -n 200 /var/log/postgresql/postgresql-16-main.log",
    directory: "/home/deploy",
    exitCode: 0,
    duration: "0.1s",
    bytes: "18.4 KB"
  },
  {
    id: "3",
    time: "14:03:30",
    user: "deploy",
    host: "prod-db-01",
    command: "systemctl restart pgbouncer",
    directory: "/home/deploy",
    exitCode: 1,
    duration: "2.1s",
    bytes: "312 B"
  },
  {
    id: "4",
    time: "14:04:02",
    user: "root",
    host: "prod-db-01",
    command: "systemctl restart pgbouncer",
    directory: "/root",
    exitCode: 0,
    duration: "1.8s",
    bytes: "96 B"
  }
];

const stressed: Command[] = Array.from({ length: 40 }, (_, index) => ({
  id: `long-${index + 1}`,
  time: `2026-11-30 23:${String(10 + index).padStart(2, "0")}:07.${String(100 + index * 7).slice(-3)}`,
  user: "svc-platform-maintenance-automation-runner",
  host: `ip-10-142-${index}-17.eu-central-1.compute.internal`,
  command: `kubectl --context arn:aws:eks:eu-central-1:123456789012:cluster/production-payments-primary -n payments-processing-workers logs deployment/settlement-reconciliation-worker --since=24h --tail=${(index + 1) * 500} | grep -E 'reconcile|retry|timeout'`,
  directory: "/srv/platform/runbooks/payments/settlement-reconciliation/incident-2026-11-30",
  exitCode: index % 7 === 3 ? 137 : 0,
  duration: `${(index * 13.7 + 2).toFixed(1)}s`,
  bytes: `${(index * 3.3 + 1).toFixed(1)} MB`
}));

const columns: DataTableColumn<Command>[] = [
  { id: "time", header: "Time", width: 200, mono: true, render: (row) => row.time },
  { id: "user", header: "User", width: 160, render: (row) => row.user },
  { id: "host", header: "Host", width: 200, mono: true, render: (row) => row.host },
  {
    id: "command",
    header: "Command",
    primary: true,
    grow: true,
    mono: true,
    wrap: 2,
    render: (row) => row.command
  },
  { id: "directory", header: "Directory", width: 200, mono: true, render: (row) => row.directory },
  { id: "exit", header: "Exit", width: 72, align: "end", render: (row) => row.exitCode },
  { id: "duration", header: "Duration", width: 96, align: "end", render: (row) => row.duration },
  { id: "bytes", header: "Output", width: 96, align: "end", render: (row) => row.bytes }
];

const logs = [
  { label: "No commands", title: "Session on staging-web-02", rows: [] },
  { label: "Session log", title: "Session on prod-db-01", rows: commands },
  { label: "Long session log", title: "Session on the production payments cluster", rows: stressed }
];

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-wrap items-center justify-center gap-3">
      {logs.map((log) => (
        <UI.Sheet key={log.label}>
          <UI.SheetTrigger asChild>
            <Button variant="outline">{log.label}</Button>
          </UI.SheetTrigger>
          <UI.SheetContent size="workspace">
            <UI.SheetHeader>
              <UI.SheetTitle>{log.title}</UI.SheetTitle>
            </UI.SheetHeader>
            <UI.SheetBody>
              <DataTable
                label="Commands"
                rows={log.rows}
                columns={columns}
                getRowId={(row) => row.id}
                rowLabel={(row) => row.command}
                empty={
                  <EmptyState size="sm" media="bare" icon="terminal" title="No commands run" />
                }
              />
            </UI.SheetBody>
            <UI.SheetFooter>
              <UI.SheetClose asChild>
                <Button variant="outline">Close</Button>
              </UI.SheetClose>
            </UI.SheetFooter>
          </UI.SheetContent>
        </UI.Sheet>
      ))}
    </div>
  );
}
