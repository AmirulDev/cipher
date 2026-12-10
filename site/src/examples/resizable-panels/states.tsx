import { EmptyState } from "@novic-vault/cipher/ui/empty";
import { DataList, List, ListRow } from "@novic-vault/cipher/ui/list";
import { ResizablePanels } from "@novic-vault/cipher/ui/resizable-panels";

const longKey =
  "PAYMENTS_SERVICE_PRIMARY_POSTGRES_CONNECTION_STRING_FOR_THE_EUROPE_WEST_FAILOVER_REGION";
const longValue =
  "postgresql://payments_service_readwrite:example@payments-primary.europe-west.internal.example.com:5432/payments_ledger?sslmode=verify-full&application_name=payments-reconciliation-worker";

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="h-64 w-full min-w-0 border border-[color:var(--cipher-line-soft)]">
          <ResizablePanels
            className="size-full"
            defaultSize={40}
            minSizes={[25, 30]}
            separatorLabel="Resize the secret list"
            start={<EmptyState media="bare" size="sm" icon="key" title="No secrets yet" />}
            end={<EmptyState media="bare" size="sm" icon="inbox" title="Nothing selected" />}
          />
        </div>
        <figcaption className="text-muted-foreground text-xs">{"empty"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="h-80 w-full min-w-0 border border-[color:var(--cipher-line-soft)]">
          <ResizablePanels
            className="size-full"
            defaultSize={40}
            minSizes={[25, 30]}
            separatorLabel="Resize the secret list"
            start={
              <List label="Secrets" variant="bare" size="sm">
                {Array.from({ length: 12 }, (_, index) => (
                  <ListRow
                    key={index}
                    value={String(index)}
                    label={`${longKey}_${index + 1}`}
                    title={`${longKey}_${index + 1}`}
                    current={index === 0}
                  />
                ))}
              </List>
            }
            end={
              <div className="p-4">
                <DataList
                  variant="props"
                  items={[
                    ["Key", `${longKey}_1`],
                    ["Value", longValue],
                    ["Environment", "Production (europe-west failover)"],
                    ["Updated", "2 hours ago"]
                  ]}
                />
              </div>
            }
          />
        </div>
        <figcaption className="text-muted-foreground text-xs">{"long content"}</figcaption>
      </figure>
    </div>
  );
}
