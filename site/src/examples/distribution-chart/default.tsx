import { DistributionChart } from "@novic-vault/cipher/ui/distribution-chart";

const methods = [
  { id: "acme", label: "ACME", value: 1_204, link: { href: "#acme" } },
  { id: "est", label: "EST", value: 642, link: { href: "#est" } },
  { id: "api", label: "API", value: 318, link: { href: "#api" } },
  { id: "manual", label: "Manual import", value: 97, link: { href: "#manual" } },
  { id: "scep", label: "SCEP", value: 41 }
];

export default function Example() {
  return (
    <figure className="m-0 flex w-full max-w-xl min-w-0 flex-col gap-3">
      <DistributionChart label="Enrollment method" items={methods} />
      <figcaption className="text-muted-foreground text-xs">
        {"Five segments in chart-1 to chart-5, four of them linked"}
      </figcaption>
    </figure>
  );
}
