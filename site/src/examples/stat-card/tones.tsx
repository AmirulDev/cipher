import { hueScope } from "@novic-vault/cipher/lib/hue";
import { StatCard } from "@novic-vault/cipher/ui/stat-card";
import { StatCardChart, type StatCardChartProps } from "@novic-vault/cipher/ui/stat-card-chart";

const metrics: {
  label: string;
  value: string;
  tone: StatCardChartProps["tone"];
  data: number[];
}[] = [
  {
    label: "Total certificates",
    value: "1,482",
    tone: "hue",
    data: [1210, 1260, 1302, 1355, 1390, 1441, 1482]
  },
  {
    label: "Active",
    value: "1,318",
    tone: "ok",
    data: [1080, 1122, 1170, 1214, 1240, 1290, 1318]
  },
  {
    label: "Expiring soon",
    value: "64",
    tone: "warn",
    data: [22, 31, 28, 40, 52, 47, 64]
  },
  { label: "Expired", value: "41", tone: "bad", data: [58, 55, 49, 52, 46, 44, 41] },
  { label: "Revoked", value: "59", tone: "neutral", data: [50, 50, 52, 55, 55, 57, 59] }
];

const fills: StatCardChartProps["fill"][] = ["solid", "halftone", "none"];

export default function Example() {
  return (
    <div {...hueScope(250)} className="flex w-full min-w-0 flex-col gap-6">
      {fills.map((fill) => (
        <div
          key={fill}
          className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4"
        >
          {metrics.map((metric) => (
            <StatCard
              key={metric.label}
              label={metric.label}
              value={metric.value}
              note={`${fill} fill`}
              chartPlacement="bleed"
              chart={
                <StatCardChart
                  data={metric.data}
                  label={metric.label}
                  tone={metric.tone}
                  fill={fill}
                />
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
}
