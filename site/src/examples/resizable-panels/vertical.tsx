import { useState } from "react";

import { CodeEditor } from "@novic-vault/cipher/ui/code-editor";
import { ResizablePanels } from "@novic-vault/cipher/ui/resizable-panels";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@novic-vault/cipher/ui/table";

const rows = [
  { account: "payments-replica", sessions: 42 },
  { account: "analytics-warehouse", sessions: 17 },
  { account: "billing-primary", sessions: 9 },
  { account: "support-readonly", sessions: 3 }
];

export default function Example() {
  const [query, setQuery] = useState(
    "SELECT account_name, count(*) AS sessions\nFROM sessions\nGROUP BY account_name\nORDER BY sessions DESC;"
  );
  return (
    <div className="h-96 w-full min-w-0 border border-[color:var(--cipher-line-soft)]">
      <ResizablePanels
        direction="vertical"
        className="size-full"
        defaultSize={35}
        minSizes={[15, 20]}
        separatorLabel="Resize the query editor"
        start={
          <div className="flex flex-1 flex-col p-3">
            <CodeEditor
              aria-label="Query"
              value={query}
              onChange={setQuery}
              dialect="postgres"
              rows={2}
              className="flex-1"
            />
          </div>
        }
        end={
          <div className="p-3">
            <Table aria-label="Query results">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">account_name</TableHead>
                  <TableHead scope="col" className="text-right">
                    sessions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.account}>
                    <TableCell>{row.account}</TableCell>
                    <TableCell className="text-right">{row.sessions}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        }
      />
    </div>
  );
}
