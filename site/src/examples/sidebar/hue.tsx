import { useState } from "react";

import { hueScope } from "@novic-vault/cipher/lib/hue";
import { HuePortal } from "@novic-vault/cipher/scope";
import { Badge } from "@novic-vault/cipher/ui/badge";
import { Sidebar, type SidebarProps } from "@novic-vault/cipher/ui/sidebar";

const ORG_HUE = 250;

const sections: SidebarProps["sections"] = [
  {
    items: [
      { id: "home", label: "Home", icon: "home", scopeHue: ORG_HUE },
      { id: "integrations", label: "Integrations", icon: "link", scopeHue: ORG_HUE }
    ]
  },
  {
    label: "Products",
    items: [
      {
        id: "secrets",
        label: "Secrets Management",
        icon: "key",
        hue: 95,
        iconMotion: "draw",
        children: [
          { id: "secrets-projects", label: "Projects" },
          { id: "secrets-insights", label: "Insights" },
          { id: "secrets-sharing", label: "Secret sharing" }
        ]
      },
      {
        id: "certificates",
        label: "Certificates (PKI)",
        icon: "cert",
        hue: 56,
        iconMotion: "draw"
      },
      {
        id: "agent-vault",
        label: "Agent Vault",
        icon: "agent",
        hue: 152,
        iconMotion: "draw",
        badge: (
          <Badge size="sm" tone="soft" collapse>
            Preview
          </Badge>
        )
      }
    ]
  },
  {
    label: "Administration",
    items: [
      { id: "audit", label: "Audit logs", icon: "history", scopeHue: ORG_HUE },
      {
        id: "settings",
        label: "Settings",
        icon: "settings",
        scopeHue: ORG_HUE,
        children: [
          { id: "settings-general", label: "General" },
          { id: "settings-members", label: "Members" }
        ]
      }
    ]
  }
];

const HUE = 95;

const Shell = ({
  defaultCollapsed,
  defaultCurrent = "secrets-insights"
}: {
  defaultCollapsed?: boolean;
  defaultCurrent?: string;
}) => {
  const [current, setCurrent] = useState(defaultCurrent);
  return (
    <Sidebar
      sections={sections}
      current={current}
      onNavigate={(item) => setCurrent(item.id)}
      defaultCollapsed={defaultCollapsed}
    />
  );
};

export default function Example() {
  return (
    <HuePortal hue={HUE} level="pop">
      <div
        {...hueScope(HUE, "pop")}
        className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] items-start gap-x-6 gap-y-8"
      >
        <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
          <div className="relative isolate h-[520px] w-full min-w-0 [transform:translateZ(0)] overflow-auto">
            <Shell />
          </div>
          <figcaption className="text-muted-foreground text-xs">
            {"Expanded: hover previews the current row at half strength"}
          </figcaption>
        </figure>
        <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
          <div className="relative isolate h-[520px] w-full min-w-0 [transform:translateZ(0)] overflow-auto">
            <Shell defaultCollapsed />
          </div>
          <figcaption className="text-muted-foreground text-xs">
            {"Rail: the group holding the current page, and its flyout"}
          </figcaption>
        </figure>
        <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
          <div
            {...hueScope(ORG_HUE)}
            className="relative isolate h-[520px] w-full min-w-0 [transform:translateZ(0)] overflow-auto"
          >
            <Shell defaultCurrent="settings-general" />
          </div>
          <figcaption className="text-muted-foreground text-xs">
            {"A subtle scope: the current row holds a neutral tint and its icon takes the hue"}
          </figcaption>
        </figure>
        <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
          <div
            {...hueScope(ORG_HUE)}
            className="relative isolate h-[520px] w-full min-w-0 [transform:translateZ(0)] overflow-auto"
          >
            <Shell defaultCollapsed defaultCurrent="settings-general" />
          </div>
          <figcaption className="text-muted-foreground text-xs">
            {"A subtle scope on the rail"}
          </figcaption>
        </figure>
      </div>
    </HuePortal>
  );
}
