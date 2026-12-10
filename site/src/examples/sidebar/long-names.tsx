import { type ReactNode, useState } from "react";

import { Badge } from "@novic-vault/cipher/ui/badge";
import { Sidebar, type SidebarProps } from "@novic-vault/cipher/ui/sidebar";
import { AppInset, AppShell, TopBar } from "@novic-vault/cipher/ui/top-bar";

const sparse: SidebarProps["sections"] = [
  {
    items: [
      { id: "home", label: "Home", icon: "home" },
      { id: "kms", label: "KMS", icon: "lock" },
      { id: "pam", label: "PAM", icon: "terminal" }
    ]
  }
];

const typical: SidebarProps["sections"] = [
  {
    items: [
      { id: "home", label: "Home", icon: "home" },
      { id: "inbox", label: "Needs you", icon: "inbox", count: 4 }
    ]
  },
  {
    label: "Products",
    items: [
      { id: "secrets", label: "Secrets Management", icon: "key" },
      { id: "certificates", label: "Certificate Management", icon: "cert" },
      { id: "kms", label: "Key Management (KMS)", icon: "lock" },
      { id: "pam", label: "Privileged Access Management", icon: "terminal" },
      { id: "scanning", label: "Secret Scanning", icon: "search" }
    ]
  }
];

const stressed: SidebarProps["sections"] = [
  {
    label: "Products",
    items: [
      {
        id: "pam",
        label: "Privileged Access Management",
        icon: "terminal",
        badge: (
          <Badge size="sm" tone="soft" collapse>
            Preview
          </Badge>
        )
      },
      { id: "kms", label: "Key Management (KMS)", icon: "lock", count: 12 },
      {
        id: "certificates",
        label: "Certificate Management and Public Key Infrastructure",
        icon: "cert",
        children: [
          { id: "certificates-authorities", label: "Private certificate authorities" },
          { id: "certificates-subscribers", label: "Subscribers and enrollment profiles" },
          {
            id: "certificates-expiring",
            label: "Certificates expiring within thirty days",
            badge: (
              <Badge size="sm" tone="warn" collapse>
                3 expiring
              </Badge>
            )
          }
        ],
        defaultOpen: true
      },
      {
        id: "integrations",
        label: "Integrations for production-eu-west-1-platform-services",
        icon: "link",
        drillIn: true
      }
    ]
  }
];

const Shell = ({
  sections,
  defaultCollapsed
}: {
  sections: SidebarProps["sections"];
  defaultCollapsed?: boolean;
}) => {
  const [current, setCurrent] = useState("home");
  return (
    <Sidebar
      sections={sections}
      current={current}
      onNavigate={(item) => setCurrent(item.id)}
      defaultCollapsed={defaultCollapsed}
    />
  );
};

const Frame = ({ caption, children }: { caption: string; children: ReactNode }) => (
  <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
    <div className="relative isolate h-[420px] w-full min-w-0 [transform:translateZ(0)] overflow-auto">
      {children}
    </div>
    <figcaption className="text-muted-foreground text-xs">{caption}</figcaption>
  </figure>
);

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-8">
      <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] items-start gap-x-6 gap-y-8">
        <Frame caption="Short names, no tooltips">
          <Shell sections={sparse} />
        </Frame>
        <Frame caption="Product names, full name on hover or focus">
          <Shell sections={typical} />
        </Frame>
        <Frame caption="Long names with badges, counts and children">
          <Shell sections={stressed} />
        </Frame>
        <Frame caption="Rail keeps its own tooltip">
          <Shell sections={typical} defaultCollapsed />
        </Frame>
      </div>
      <div className="w-full max-w-[600px]">
        <Frame caption="Narrow, long names in the navigation sheet">
          <AppShell>
            <TopBar breadcrumb={[{ label: "Products", href: "#sidebar" }]} />
            <Shell sections={stressed} />
            <AppInset />
          </AppShell>
        </Frame>
      </div>
    </div>
  );
}
