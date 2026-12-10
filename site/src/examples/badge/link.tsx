import { Badge } from "@novic-vault/cipher/ui/badge";

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-wrap items-center gap-x-8 gap-y-4">
          <Badge tone="warn" dot link={{ href: "#/components/badge" }}>
            Pending approval
          </Badge>
          <Badge
            tone="warn"
            dot
            link={{ href: "#/components/badge" }}
            reason="Open approval request"
          >
            Pending approval
          </Badge>
          <Badge tone="info" href="https://infisical.com/docs" external>
            Docs
          </Badge>
          <Badge tone="soft" size="sm" link={{ href: "#/components/badge" }}>
            v2.4.1
          </Badge>
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"in-app link, with a hover reason, external link, sm"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full max-w-60 min-w-0 flex-nowrap items-center gap-2">
          <span className="min-w-0 truncate text-sm">prod-payments-api.internal.example.com</span>
          <Badge tone="warn" dot collapse link={{ href: "#/components/badge" }}>
            Pending approval from security reviewers
          </Badge>
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"collapse: the badge drops to its dot and keeps the chevron"}
        </figcaption>
      </figure>
    </div>
  );
}
