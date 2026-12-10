import { Button } from "@novic-vault/cipher/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@novic-vault/cipher/ui/card";
import { DataTable } from "@novic-vault/cipher/ui/data-table";
import { EmptyState } from "@novic-vault/cipher/ui/empty";
import { NoResultsState } from "@novic-vault/cipher/ui/no-results";
import { Grid } from "@novic-vault/cipher/ui/layout";

type Connection = { id: string; name: string; app: string };

const columns = [
  { id: "name", header: "Name", render: (row: Connection) => row.name },
  { id: "app", header: "App", render: (row: Connection) => row.app }
];

const table = {
  label: "App connections",
  rows: [] as Connection[],
  columns,
  getRowId: (row: Connection) => row.id,
  rowLabel: (row: Connection) => row.name
};

const firstRun = (
  <EmptyState
    size="sm"
    icon="apps"
    title="No app connections yet"
    actions={<Button>Add connection</Button>}
  />
);

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8 md:grid-cols-2">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <DataTable {...table} empty={firstRun} />
        <figcaption className="text-muted-foreground text-xs">
          {"First run: a DataTable draws ghost rows"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <DataTable {...table} empty={<NoResultsState filters onClear={() => {}} />} />
        <figcaption className="text-muted-foreground text-xs">
          {"Filtered to nothing: the ghost stays, so the table keeps its size"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Card variant="framed" flush>
          <CardHeader>
            <CardTitle>App connections</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable {...table} empty={firstRun} />
          </CardContent>
        </Card>
        <figcaption className="text-muted-foreground text-xs">
          {"Flush in a framed Card: no ghost, the same height as a ghosted table"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Grid
          empty={
            <EmptyState
              size="sm"
              icon="folder"
              title="No projects yet"
              actions={<Button>Create project</Button>}
            />
          }
        />
        <figcaption className="text-muted-foreground text-xs">
          {"First run: a Grid draws ghost cards"}
        </figcaption>
      </figure>
    </div>
  );
}
