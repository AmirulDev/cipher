import { useLayoutEffect, useRef } from "react";

import { List, ListRow } from "@infisical/cipher/ui/list";
import { PageEndMarks } from "@infisical/cipher/ui/page-end-marks";
import { PageHeader } from "@infisical/cipher/ui/page-header";
import { Pagination } from "@infisical/cipher/ui/pagination";
import { AppInset, AppShell, PageGutter } from "@infisical/cipher/ui/top-bar";

const secrets = Array.from(
  { length: 20 },
  (_, index) => `service_${String(index + 1).padStart(2, "0")}_api_key`
);

export default function Example() {
  const inset = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const node = inset.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, []);
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
        <div className="relative isolate h-[560px] w-full min-w-0 [transform:translateZ(0)] overflow-auto">
          <AppShell>
            <AppInset ref={inset}>
              <PageGutter className="flex-[1_0_auto]">
                <PageHeader title="Secrets" />
                <List label="Secrets">
                  {secrets.map((key) => (
                    <ListRow key={key} value={key} label={key} title={<code>{key}</code>} />
                  ))}
                </List>
                <Pagination label="Secrets pages" pageCount={3} defaultPage={1} />
              </PageGutter>
              <PageEndMarks />
            </AppInset>
          </AppShell>
        </div>
      </div>
      <figcaption className="text-muted-foreground text-xs">
        {"A long page scrolled to the end: the marks start under the pagination"}
      </figcaption>
    </figure>
  );
}
