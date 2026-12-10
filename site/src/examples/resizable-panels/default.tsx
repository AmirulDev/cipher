import { useState } from "react";

import { DataList, List, ListRow } from "@novic-vault/cipher/ui/list";
import { ResizablePanels } from "@novic-vault/cipher/ui/resizable-panels";

const secrets = [
  { key: "DATABASE_URL", environment: "Production", version: 14, updated: "2 hours ago" },
  { key: "STRIPE_SECRET_KEY", environment: "Production", version: 3, updated: "Yesterday" },
  { key: "REDIS_PASSWORD", environment: "Staging", version: 7, updated: "Mar 4" },
  { key: "SMTP_PASSWORD", environment: "Development", version: 1, updated: "Feb 18" }
];

export default function Example() {
  const [selected, setSelected] = useState(secrets[0].key);
  const secret = secrets.find((item) => item.key === selected) ?? secrets[0];
  return (
    <div className="h-80 w-full min-w-0 border border-[color:var(--cipher-line-soft)]">
      <ResizablePanels
        className="size-full"
        defaultSize={40}
        minSizes={[25, 30]}
        separatorLabel="Resize the secret list"
        start={
          <List label="Secrets" variant="bare" size="sm">
            {secrets.map((item) => (
              <ListRow
                key={item.key}
                value={item.key}
                label={item.key}
                title={item.key}
                meta={item.updated}
                current={item.key === selected}
                onClick={() => setSelected(item.key)}
              />
            ))}
          </List>
        }
        end={
          <div className="p-4">
            <DataList
              variant="props"
              items={[
                ["Key", secret.key],
                ["Environment", secret.environment],
                ["Version", String(secret.version)],
                ["Updated", secret.updated]
              ]}
            />
          </div>
        }
      />
    </div>
  );
}
