import { Icon, type IconName } from "@novic-vault/cipher/ui/icon";

const glyphs: { name: IconName; token: string }[] = [
  { name: "check", token: "ok-icon" },
  { name: "download", token: "kind-import" },
  { name: "zap", token: "kind-dynamic-secret" },
  { name: "folder", token: "kind-folder" },
  { name: "sync", token: "kind-rotation" },
  { name: "honey", token: "kind-honey-token" },
  { name: "proxy", token: "kind-proxy" }
];

const states = [
  { caption: "One check", items: [{ label: "Connected", done: true }] },
  {
    caption: "Checklist",
    items: [
      { label: "Create a project", done: true },
      { label: "Add an environment", done: true },
      { label: "Import 24 secrets", done: true },
      { label: "Invite your team", done: false }
    ]
  },
  {
    caption: "Long names wrap beside the check",
    items: [
      {
        label:
          "Rotated STRIPE_SECRET_KEY_PRODUCTION_PAYMENTS_LIVE_WEBHOOK_SIGNING across every environment",
        done: true
      },
      {
        label:
          "Synced 1,284 secrets from /services/payments/billing-reconciliation to AWS Secrets Manager",
        done: true
      }
    ]
  }
];

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex flex-wrap gap-x-5 gap-y-4">
          {glyphs.map(({ name, token }) => (
            <span key={token} className="flex flex-col items-center gap-2 text-xs">
              <Icon name={name} size={20} style={{ color: `var(--cipher-${token})` }} />
              <span className="font-mono">{token}</span>
            </span>
          ))}
        </div>
        <figcaption className="text-muted-foreground text-xs">
          ok-icon beside the kind glyphs
        </figcaption>
      </figure>
      {states.map(({ caption, items }) => (
        <figure key={caption} className="m-0 flex w-full min-w-0 flex-col gap-3">
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            {items.map(({ label, done }) => (
              <li key={label} className="flex min-w-0 items-start gap-2">
                <Icon
                  name={done ? "check" : "clock"}
                  label={done ? "Done" : "Pending"}
                  size={16}
                  lead
                  className={done ? "text-(--cipher-ok-icon)" : "text-(--cipher-muted)"}
                />
                <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
              </li>
            ))}
          </ul>
          <figcaption className="text-muted-foreground text-xs">{caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
