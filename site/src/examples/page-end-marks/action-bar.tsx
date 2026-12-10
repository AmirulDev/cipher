import { useState } from "react";

import { FloatingActionBar } from "@novic-vault/cipher/ui/floating-action-bar";
import { List, ListRow } from "@novic-vault/cipher/ui/list";
import { PageEndMarks } from "@novic-vault/cipher/ui/page-end-marks";
import { PageHeader } from "@novic-vault/cipher/ui/page-header";
import { AppInset, AppShell, PageGutter } from "@novic-vault/cipher/ui/top-bar";

import { OverlayStage } from "../overlay-stage";

const secrets = Array.from(
  { length: 4 },
  (_, index) => `service_${String(index + 1).padStart(2, "0")}_api_key`
);

export default function Example() {
  const [selected, setSelected] = useState<string[]>([secrets[2], secrets[3]]);
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <OverlayStage height={560}>
        <div className="h-[560px]">
          <AppShell>
            <AppInset>
              <PageGutter>
                <PageHeader title="Secrets" />
                <List
                  label="Secrets"
                  selection="multiple"
                  selectedIds={selected}
                  onSelectionChange={setSelected}
                >
                  {secrets.map((key) => (
                    <ListRow key={key} value={key} label={key} title={<code>{key}</code>} />
                  ))}
                </List>
              </PageGutter>
              <PageEndMarks />
              <FloatingActionBar
                count={selected.length}
                total={secrets.length}
                onSelectAll={() => setSelected(secrets)}
                onClear={() => setSelected([])}
                actions={[{ label: "Delete", icon: "trash", danger: true, onClick: () => setSelected([]) }]}
              />
            </AppInset>
          </AppShell>
        </div>
      </OverlayStage>
      <figcaption className="text-muted-foreground text-xs">
        {"The action bar floats over the marks without moving them"}
      </figcaption>
    </figure>
  );
}
