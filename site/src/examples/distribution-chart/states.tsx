import { DistributionChart } from "@novic-vault/cipher/ui/distribution-chart";

const states = [
  {
    caption: "Empty",
    node: <DistributionChart label="Issuing CA" items={[]} empty="No certificates issued yet" />
  },
  {
    caption: "All zero",
    node: (
      <DistributionChart
        label="Time to expiry"
        empty="No expiration data"
        items={[
          { id: "expired", label: "Expired", value: 0 },
          { id: "soon", label: "Within 30 days", value: 0 }
        ]}
      />
    )
  },
  {
    caption: "One item, no total",
    node: (
      <DistributionChart
        label="Key algorithm"
        showTotal={false}
        items={[{ id: "rsa-2048", label: "RSA 2048", value: 12 }]}
      />
    )
  }
];

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] items-start gap-x-8 gap-y-8">
      {states.map((state) => (
        <figure key={state.caption} className="m-0 flex w-full min-w-0 flex-col gap-3">
          {state.node}
          <figcaption className="text-muted-foreground text-xs">{state.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
