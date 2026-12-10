import { MiddleTruncate } from "@novic-vault/cipher/ui/middle-truncate";
import { CopyButton } from "@novic-vault/cipher/ui/sensitive-editor";

const path = "applications/staging/services/payment-processing/configuration/retention-policy";
export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-start gap-3">
          <MiddleTruncate text="project_staging" />
        </div>
        <figcaption className="text-muted-foreground text-xs">{"Fits fully"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-start gap-3">
          <div className="flex w-full items-center gap-2">
            <div className="w-48 max-w-full min-w-0">
              <MiddleTruncate text={path} mono={false} />
            </div>
            <CopyButton iconOnly value={path} label="Copy full resource path" />
          </div>
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Default end, plain text"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-start gap-3">
          <div className="w-16 max-w-full">
            <MiddleTruncate keepEnd={16} mono>
              {path}
            </MiddleTruncate>
          </div>
        </div>
        <figcaption className="text-muted-foreground text-xs">{"Narrow, end 16"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-start gap-3">
          <div className="flex w-full min-w-0 items-baseline justify-between gap-3">
            <span className="text-muted-foreground flex-none">Project</span>
            <span className="min-w-0">
              <MiddleTruncate text="infisical" />
            </span>
          </div>
          <div className="flex w-full min-w-0 items-baseline justify-between gap-3">
            <span className="text-muted-foreground flex-none">Path</span>
            <span className="min-w-0">
              <MiddleTruncate text={path} mono />
            </span>
          </div>
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"In a cell sized to its text: a short value stays whole, a long one truncates"}
        </figcaption>
      </figure>
    </div>
  );
}
