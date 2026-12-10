import { Button } from "@novic-vault/cipher/ui/button";
import { Card } from "@novic-vault/cipher/ui/card";
import { DataTable, type DataTableColumn } from "@novic-vault/cipher/ui/data-table";
import { DetailLayout } from "@novic-vault/cipher/ui/layout";
import { DataList, List, ListRow } from "@novic-vault/cipher/ui/list";

type Event = {
  id: string;
  actor: string;
  action: string;
  path: string;
  environment: string;
  source: string;
  time: string;
};

const events: Event[] = [
  {
    id: "e1",
    actor: "maximilian.vandenberghe-okonkwo@platform-engineering.example.com",
    action: "Updated secret",
    path: "/platform-core/shared-infrastructure/production/payments-api/STRIPE_WEBHOOK_SIGNING_SECRET",
    environment: "Production",
    source: "Kubernetes operator in cluster eu-west-1-prod-shared",
    time: "4 minutes ago"
  },
  {
    id: "e2",
    actor: "sarah.lin@example.com",
    action: "Read secret",
    path: "/payments/stripe/API_KEY",
    environment: "Staging",
    source: "CLI",
    time: "2 hours ago"
  },
  {
    id: "e3",
    actor: "github-actions-self-hosted-runner-payments-deploy",
    action: "Rotated secret",
    path: "/payments/postgres/DATABASE_URL",
    environment: "Production",
    source: "Secret rotation",
    time: "Yesterday"
  }
];

const columns: DataTableColumn<Event>[] = [
  { id: "actor", header: "Actor", primary: true, grow: true, render: (row) => row.actor },
  { id: "action", header: "Action", width: 144, render: (row) => row.action },
  { id: "path", header: "Path", minWidth: 320, mono: true, render: (row) => row.path },
  { id: "environment", header: "Environment", width: 128, render: (row) => row.environment },
  { id: "source", header: "Source", width: 240, dropFirst: true, render: (row) => row.source },
  { id: "time", header: "Time", width: 128, render: (row) => row.time }
];

const Sparse = () => (
  <DetailLayout>
    <List label="Members" title="Members">
      <ListRow value="sarah" label="sarah.lin@example.com" title="sarah.lin@example.com" />
    </List>
  </DetailLayout>
);

const Typical = () => (
  <DetailLayout>
    <List
      label="Auth methods"
      title="Authentication"
      action={
        <Button variant="outline" size="sm" icon="plus">
          Add auth method
        </Button>
      }
    >
      <ListRow
        value="universal"
        label="Universal Auth"
        title="Universal Auth"
        description="Last used 4 minutes ago"
      />
      <ListRow
        value="oidc"
        label="OIDC Auth"
        title="OIDC Auth"
        description="Not used in the last 30 days"
      />
    </List>
    <List label="Projects" title="Projects">
      <ListRow
        value="payments"
        label="payments-api"
        title={<code>payments-api</code>}
        meta="Developer"
      />
      <ListRow
        value="platform"
        label="platform-core-shared-infrastructure-eu-west-1"
        title={<code>platform-core-shared-infrastructure-eu-west-1</code>}
        meta="Viewer"
      />
    </List>
  </DetailLayout>
);

const Stressed = () => (
  <DetailLayout
    secondaryLabel="Retention"
    secondary={
      <Card variant="framed" title="Retention">
        <DataList
          variant="props"
          density="compact"
          items={[
            ["Retention period", "400 days"],
            [
              "Export destination",
              <code key="export">
                s3://platform-core-shared-infrastructure-audit-log-archive-eu-west-1/production
              </code>
            ]
          ]}
        />
      </Card>
    }
  >
    <Card
      variant="framed"
      title="Audit events for platform-core-shared-infrastructure-eu-west-1 production payments service accounts"
      action={<Button variant="outline">Export</Button>}
    >
      <DataTable
        label="Audit events"
        rows={events}
        columns={columns}
        getRowId={(row) => row.id}
        rowLabel={(row) => row.actor}
      />
    </Card>
  </DetailLayout>
);

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-6">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Sparse />
        <figcaption className="text-muted-foreground text-xs">
          {"Without an aside, the main column takes the full width"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Typical />
        <figcaption className="text-muted-foreground text-xs">
          {"Several cards stack in the one column"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Stressed />
        <figcaption className="text-muted-foreground text-xs">
          {"Long title and a wide table, with secondary following the main content"}
        </figcaption>
      </figure>
    </div>
  );
}
