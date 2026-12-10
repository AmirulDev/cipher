import { Button } from "@novic-vault/cipher/ui/button";
import { EmptyState } from "@novic-vault/cipher/ui/empty";
import { PageEndMarks } from "@novic-vault/cipher/ui/page-end-marks";
import { PageHeader } from "@novic-vault/cipher/ui/page-header";
import { AppInset, AppShell, PageGutter } from "@novic-vault/cipher/ui/top-bar";

export default function Example() {
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
        <div className="relative isolate h-[560px] w-full min-w-0 [transform:translateZ(0)] overflow-auto">
          <AppShell>
            <AppInset>
              <PageGutter>
                <PageHeader title="Webhooks" actions={<Button variant="accent">Add webhook</Button>} />
                <EmptyState
                  media="bare"
                  icon="webhook"
                  title="No webhooks yet"
                  description="Send an event to your endpoint each time a secret changes."
                />
              </PageGutter>
              <PageEndMarks />
            </AppInset>
          </AppShell>
        </div>
      </div>
      <figcaption className="text-muted-foreground text-xs">
        {"A short page: the marks hold the bottom of the inset"}
      </figcaption>
    </figure>
  );
}
