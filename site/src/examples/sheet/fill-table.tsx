import { Button } from "@novic-vault/cipher/ui/button";
import { DataTable, type DataTableColumn } from "@novic-vault/cipher/ui/data-table";
import { EmptyState } from "@novic-vault/cipher/ui/empty";
import * as UI from "@novic-vault/cipher/ui/sheet";

type Event = { id: string; actor: string; action: string };
const actions = ["Read secret", "Updated secret", "Rotated credential", "Exported environment"];
const events: Event[] = Array.from({ length: 500 }, (_, index) => ({
  id: `event-${index}`,
  actor:
    index % 9 === 0
      ? `ci-deploy-runner-for-payments-gateway-regional-failover-${index + 1}@acme.dev`
      : `member.${index + 1}@acme.dev`,
  action: actions[index % actions.length]
}));
const columns: DataTableColumn<Event>[] = [
  { id: "actor", header: "Actor", primary: true, text: (row) => row.actor },
  { id: "action", header: "Action", width: 180, dropFirst: true, text: (row) => row.action }
];

function EventsSheet({ trigger, rows }: { trigger: string; rows: Event[] }) {
  return (
    <UI.Sheet>
      <UI.SheetTrigger asChild>
        <Button variant="outline">{trigger}</Button>
      </UI.SheetTrigger>
      <UI.SheetContent size="md">
        <UI.SheetHeader>
          <UI.SheetTitle>Audit events</UI.SheetTitle>
        </UI.SheetHeader>
        <UI.SheetBody fill>
          <DataTable
            label="Audit events"
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            rowLabel={(row) => row.actor}
            height="fill"
            virtual
            empty={<EmptyState size="sm" media="bare" icon="list" title="No events yet" />}
          />
        </UI.SheetBody>
        <UI.SheetFooter>
          <UI.SheetClose asChild>
            <Button>Done</Button>
          </UI.SheetClose>
        </UI.SheetFooter>
      </UI.SheetContent>
    </UI.Sheet>
  );
}

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-wrap items-start gap-3">
      <EventsSheet trigger="View 500 events" rows={events} />
      <EventsSheet trigger="View no events" rows={[]} />
    </div>
  );
}
