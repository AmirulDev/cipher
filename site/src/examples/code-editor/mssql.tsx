import { useState } from "react";

import { CodeEditor } from "@novic-vault/cipher/ui/code-editor";
import { Field } from "@novic-vault/cipher/ui/field";

export default function Example() {
  const [query, setQuery] = useState(
    "-- Logins that touched the ledger this week\nSELECT TOP (50) [l].[login_name], COUNT(*) AS [sessions]\nFROM [audit].[dbo].[login_events] AS [l] WITH (NOLOCK)\nWHERE [l].[event_time] >= DATEADD(day, -7, SYSUTCDATETIME())\n  AND [l].[database_name] = N'payments_ledger_replication_readwrite_us_east_1_primary'\nGROUP BY [l].[login_name]\nORDER BY [sessions] DESC;"
  );
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-6">
      <Field label="SQL Server query">
        <CodeEditor value={query} onChange={setQuery} dialect="mssql" lineNumbers rows={7} />
      </Field>
    </div>
  );
}
