import * as React from "react";

import { Badge } from "@novic-vault/cipher/ui/badge";
import { Button } from "@novic-vault/cipher/ui/button";
import { Field } from "@novic-vault/cipher/ui/field";
import { Input } from "@novic-vault/cipher/ui/input";
import { Media } from "@novic-vault/cipher/ui/item";
import { DataList, type DataListItem } from "@novic-vault/cipher/ui/list";
import { MiddleTruncate } from "@novic-vault/cipher/ui/middle-truncate";
import { MultiStep } from "@novic-vault/cipher/ui/multi-step";
import { Switch } from "@novic-vault/cipher/ui/switch";
import { toast } from "@novic-vault/cipher/ui/sonner";

type Account = {
  name: string;
  folder: string;
  host?: string;
  database?: string;
  username: string;
  rotated?: string;
};

const mono = (value: string) => <span className="font-mono">{value}</span>;

const Rotate = ({
  label,
  account,
  oneStep = false
}: {
  label: string;
  account: Account;
  oneStep?: boolean;
}) => {
  const [length, setLength] = React.useState("32");
  const [error, setError] = React.useState(false);
  const [revoke, setRevoke] = React.useState(true);
  const items: DataListItem[] = [
    ["Username", mono(account.username)],
    ...(account.host
      ? [["Host", <MiddleTruncate key="host" mono text={account.host} />] as const]
      : []),
    ...(account.database ? [["Database", mono(account.database)] as const] : []),
    ["Last rotated", account.rotated ?? "Never"]
  ];
  const steps = [
    {
      title: "Password",
      heading: "Choose the new password",
      validate: () => {
        const invalid = !(Number(length) >= 16);
        setError(invalid);
        return !invalid;
      },
      content: (
        <Field
          label="Length"
          error={error ? "Use at least 16 characters." : undefined}
        >
          <Input
            inputMode="numeric"
            value={length}
            aria-invalid={error || undefined}
            onChange={(event) => setLength(event.target.value)}
          />
        </Field>
      )
    },
    {
      title: "Confirm",
      heading: "Confirm the rotation",
      content: (
        <Switch
          layout="row"
          label="Revoke the old password"
          description="Open sessions that use it are closed."
          checked={revoke}
          onCheckedChange={setRevoke}
        />
      )
    }
  ];
  return (
    <MultiStep
      variant="sheet"
      title={account.name}
      description={account.folder}
      media={<Media icon="machine" />}
      badges={<Badge tone="outline">PostgreSQL</Badge>}
      trigger={<Button variant="outline">{label}</Button>}
      details={{ mainLabel: "Rotate", content: <DataList variant="props" items={items} /> }}
      completeLabel="Rotate"
      onComplete={() => {
        toast(`Rotated ${account.username}.`);
      }}
      steps={oneStep ? steps.slice(0, 1) : steps}
    />
  );
};

export default function Example() {
  return (
    <div className="flex flex-wrap gap-3">
      <Rotate
        label="Never rotated"
        account={{
          name: "orders-staging",
          folder: "staging-databases",
          username: "svc_orders"
        }}
      />
      <Rotate
        label="Rotate a password"
        account={{
          name: "orders-primary",
          folder: "production-databases",
          host: "orders-primary.internal.acme.dev",
          database: "orders",
          username: "svc_orders_primary",
          rotated: "November 16th, 2026"
        }}
      />
      <Rotate
        label="One step"
        oneStep
        account={{
          name: "orders-primary",
          folder: "production-databases",
          host: "orders-primary.internal.acme.dev",
          database: "orders",
          username: "svc_orders_primary",
          rotated: "November 16th, 2026"
        }}
      />
      <Rotate
        label="Long values"
        account={{
          name: "orders-primary-replica-us-east-1-failover-standby-02",
          folder: "production-databases / us-east-1 / payments-and-orders-cluster",
          host: "orders-primary-replica-02.us-east-1.rds.internal.payments.acme-corporation.dev",
          database: "orders_ledger_reconciliation_archive_2026",
          username: "svc_orders_primary_reconciliation_readonly_rotation_managed",
          rotated: "November 16th, 2026"
        }}
      />
    </div>
  );
}
