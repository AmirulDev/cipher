import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@infisical/cipher/ui/table";

const secrets = [
  { key: "API_BASE_URL", development: "Set", staging: "Set", production: "Set" },
  { key: "STRIPE_SECRET_KEY", development: "Set", staging: "Set", production: "Missing" },
  { key: "SENTRY_DSN", development: "Set", staging: "Missing", production: "Set" }
];

export default function RaisedTable() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <Table aria-label="Fabricated secrets overview" raised>
            <TableHeader ground="paper">
              <TableRow>
                <TableHead scope="col">Key</TableHead>
                <TableHead scope="col">Development</TableHead>
                <TableHead scope="col">Staging</TableHead>
                <TableHead scope="col">Production</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {secrets.map((secret) => (
                <TableRow key={secret.key}>
                  <TableCell>{secret.key}</TableCell>
                  <TableCell>{secret.development}</TableCell>
                  <TableCell>{secret.staging}</TableCell>
                  <TableCell>{secret.production}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Raised onto pop, for a table that sits directly on the page"}
        </figcaption>
      </figure>
    </div>
  );
}
