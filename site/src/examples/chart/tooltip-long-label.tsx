import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@novic-vault/cipher/ui/chart";

const data = [
  { year: "2026", renewals: 1204 },
  { year: "2027", renewals: 3588 },
  { year: "2028", renewals: 12940 }
];

export default function Example() {
  return (
    <ChartContainer
      className="aspect-auto h-60 w-full"
      config={{ renewals: { label: "Renewals per year", color: "var(--chart-1)" } }}
    >
      <BarChart accessibilityLayer data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="year" />
        <YAxis width={52} tickFormatter={(value: number) => value.toLocaleString("en-US")} />
        <ChartTooltip defaultIndex={1} content={<ChartTooltipContent />} />
        <Bar dataKey="renewals" fill="var(--color-renewals)" isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  );
}
