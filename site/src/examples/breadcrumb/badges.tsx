import { useState } from "react";

import { Badge } from "@novic-vault/cipher/ui/badge";
import { Breadcrumb } from "@novic-vault/cipher/ui/breadcrumb";

const preview = (
  <Badge tone="info" collapse reason="Agent Vault is in preview and may change before release.">
    Preview
  </Badge>
);

export default function Example() {
  const [project, setProject] = useState("agent-vault");
  const projectCrumb = (label: string) => ({
    label: project === "agent-vault" ? label : "payments",
    href: "#breadcrumb",
    badges: project === "agent-vault" ? preview : undefined,
    switcher: {
      label: "Switch project",
      value: project,
      options: [
        { value: "agent-vault", label: label },
        { value: "payments", label: "payments" }
      ],
      onChange: setProject
    }
  });
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Breadcrumb
          aria-label="Link crumb with a badge"
          items={[
            { label: "Projects", href: "#breadcrumb" },
            { label: "Agent Vault", href: "#breadcrumb", badges: preview },
            { label: "Credentials" }
          ]}
        />
        <figcaption className="text-muted-foreground text-xs">{"Link crumb"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Breadcrumb
          aria-label="Switcher crumb with a badge"
          variant="product"
          items={[
            { label: "Acme Corp", href: "#breadcrumb" },
            projectCrumb("agent-vault"),
            { label: "Credentials" }
          ]}
        />
        <figcaption className="text-muted-foreground text-xs">{"Switcher crumb"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Breadcrumb
          aria-label="Current crumb with a badge"
          items={[
            { label: "Projects", href: "#breadcrumb" },
            { label: "Agent Vault", badges: preview }
          ]}
        />
        <figcaption className="text-muted-foreground text-xs">{"Current crumb"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full max-w-[390px] min-w-0 flex-col gap-3">
        <Breadcrumb
          aria-label="Long project name with a badge"
          items={[
            { label: "Projects", href: "#breadcrumb" },
            projectCrumb("payments-reconciliation"),
            { label: "Credentials" }
          ]}
        />
        <figcaption className="text-muted-foreground text-xs">
          {"On a narrow trail the badge hides before any name truncates"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full max-w-[390px] min-w-0 flex-col gap-3">
        <Breadcrumb
          aria-label="Long project name with a badge"
          items={[
            { label: "Projects", href: "#breadcrumb" },
            projectCrumb("payments-settlement-reconciliation-agent-vault-eu-west"),
            { label: "Credentials" }
          ]}
        />
        <figcaption className="text-muted-foreground text-xs">
          {"Long names truncate only once the badge is gone"}
        </figcaption>
      </figure>
    </div>
  );
}
