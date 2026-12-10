import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@novic-vault/cipher/ui/table";

const environments = ["Development", "Staging", "QA", "Production", "Disaster recovery"];

const secrets = [
  { key: "API_BASE_URL", missing: [] as string[] },
  { key: "STRIPE_SECRET_KEY", missing: ["Production"] },
  { key: "SENTRY_DSN", missing: ["Staging", "QA"] }
];

export default function RaisedTable() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <Table aria-label="Fabricated secrets overview" raised>
            <TableHeader ground="paper">
              <TableRow>
                <TableHead scope="col" pin="start">
                  Key
                </TableHead>
                {environments.map((environment) => (
                  <TableHead key={environment} scope="col">
                    {environment}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {secrets.map((secret, index) => (
                <TableRow key={secret.key} data-state={index === 1 ? "selected" : undefined}>
                  <TableCell pin="start">{secret.key}</TableCell>
                  {environments.map((environment) => (
                    <TableCell key={environment}>
                      {secret.missing.includes(environment) ? "Missing" : "Set"}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Raised, with a pinned key column and a selected row"}
        </figcaption>
      </figure>
    </div>
  );
}
