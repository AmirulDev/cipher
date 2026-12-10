import type * as React from "react";
import { useState } from "react";

import { Button } from "@novic-vault/cipher/ui/button";
import { EmptyState } from "@novic-vault/cipher/ui/empty";
import { Icon } from "@novic-vault/cipher/ui/icon";
import { Tabs } from "@novic-vault/cipher/ui/tabs";

type OpenTab = {
  value: string;
  label: React.ReactNode;
  content: string;
  count?: number;
  countTone?: "neutral" | "warn" | "bad";
};

function useOpenTabs(initial: OpenTab[], reopen: OpenTab[]) {
  const [open, setOpen] = useState(initial);
  const [current, setCurrent] = useState(initial[0]?.value ?? "");
  const close = (value: string) => {
    const index = open.findIndex((tab) => tab.value === value);
    const rest = open.filter((tab) => tab.value !== value);
    setOpen(rest);
    if (value === current) setCurrent(rest[Math.min(index, rest.length - 1)]?.value ?? "");
  };
  const reset = () => {
    setOpen(reopen);
    setCurrent(reopen[0]?.value ?? "");
  };
  return { open, current, setCurrent, close, reset };
}

function ClosableTabs({
  label,
  initial,
  reopen = initial
}: {
  label: string;
  initial: OpenTab[];
  reopen?: OpenTab[];
}) {
  const { open, current, setCurrent, close, reset } = useOpenTabs(initial, reopen);
  if (open.length === 0)
    return (
      <EmptyState
        size="sm"
        icon="file"
        title="No open queries"
        actions={
          <Button variant="outline" size="sm" onClick={reset}>
            Reopen queries
          </Button>
        }
      />
    );
  return (
    <Tabs
      label={label}
      value={current}
      onChange={setCurrent}
      tabs={open.map((tab) => ({ ...tab, onClose: () => close(tab.value) }))}
    />
  );
}

const queries: OpenTab[] = [
  { value: "users", label: "users.sql", content: "select * from users limit 50;" },
  { value: "orders", label: "orders.sql", content: "select * from orders limit 50;" },
  { value: "audit", label: "audit-logs.sql", content: "select * from audit_logs limit 50;" }
];

const longQueries: OpenTab[] = [
  {
    value: "rotation",
    label: "secret-rotation-failures-by-environment-last-30-days.sql",
    content: "Rotation failures grouped by environment."
  },
  {
    value: "identities",
    label: "machine-identities-without-recent-authentication.sql",
    content: "Identities that have not authenticated in 90 days."
  },
  {
    value: "approvals",
    label: "pending-access-approval-requests-older-than-a-week.sql",
    content: "Access requests waiting on an approver."
  },
  {
    value: "syncs",
    label: "secret-syncs-with-repeated-destination-errors.sql",
    count: 3,
    countTone: "bad",
    content: "Syncs that failed three times in a row."
  },
  { value: "scratch", label: "scratch.sql", content: "Untitled query." }
];

const sessions: OpenTab[] = [
  {
    value: "shell",
    label: (
      <>
        <Icon name="terminal" />
        prod-db-primary
      </>
    ),
    content: "Session on the primary database host."
  },
  {
    value: "replica",
    label: (
      <>
        <Icon name="server" />
        prod-db-replica-eu-west-1-read-only-analytics
      </>
    ),
    content: "Session on the analytics read replica."
  },
  {
    value: "notes",
    label: (
      <>
        <Icon name="file" />
        runbook.md
      </>
    ),
    count: 2,
    content: "Runbook with two unresolved steps."
  }
];

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <ClosableTabs label="Open queries" initial={queries} />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"closable, middle click or Delete closes a tab"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <ClosableTabs label="Single open query" initial={queries.slice(0, 1)} reopen={queries} />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"a single tab keeps its full name"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <ClosableTabs label="Open long queries" initial={longQueries} />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"long file names truncate, the list scrolls"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <ClosableTabs label="Open sessions" initial={sessions} />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"leading icons stay inline, only the name truncates"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <ClosableTabs label="Reopened queries" initial={[]} reopen={queries} />
        </div>
        <figcaption className="text-muted-foreground text-xs">{"every tab closed"}</figcaption>
      </figure>
    </div>
  );
}
