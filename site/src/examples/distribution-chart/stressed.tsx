import { DistributionChart } from "@novic-vault/cipher/ui/distribution-chart";

const authorities = [
  {
    id: "prod",
    label: "Production Issuing CA for the payments-service-production-us-east-1 cluster",
    value: 48_204_771_390,
    link: { href: "#prod" }
  },
  { id: "staging", label: "Staging Intermediate CA", value: 9_870_412_005 },
  { id: "root", label: "Corporate Root CA G2", value: 2_105_774_118 },
  { id: "partner", label: "Partner Federation CA", value: 983_120_442 },
  { id: "iot", label: "IoT Device Fleet CA (factory provisioning)", value: 224_051_009 },
  { id: "vpn", label: "VPN Gateway CA", value: 98_700_013 },
  { id: "mail", label: "S/MIME Mail CA", value: 31_140_277 },
  { id: "dev", label: "Developer Sandbox CA", value: 4_120_590 },
  { id: "legacy", label: "Legacy SHA-1 CA (decommissioning)", value: 370_221 },
  { id: "test", label: "Test Harness CA", value: 1_002 },
  { id: "lab", label: "Lab CA", value: 7 }
];

const eight = authorities.slice(0, 8).map((authority) => ({
  ...authority,
  value: Math.round(authority.value / 1_000_000) || 1
}));

export default function Example() {
  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col gap-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <DistributionChart label="Issuing CA" items={authorities} />
        <figcaption className="text-muted-foreground text-xs">
          {
            "Eleven segments: the smallest four fold into Other, long labels truncate, billions shorten"
          }
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <DistributionChart label="Issuing CA" items={eight} />
        <figcaption className="text-muted-foreground text-xs">
          {"Exactly eight segments, chart-1 to chart-8 with no fold"}
        </figcaption>
      </figure>
    </div>
  );
}
