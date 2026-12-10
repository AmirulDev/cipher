import { Card } from "@novic-vault/cipher/ui/card";
import { HalftoneFill, type HalftoneFillProps } from "@novic-vault/cipher/ui/halftone";
import { hueScope } from "@novic-vault/cipher/lib/hue";

const area = (values: number[]) => {
  const step = 100 / (values.length - 1);
  const line = values
    .map((value, index) => `${index ? "L" : "M"}${(index * step).toFixed(2)} ${40 - value}`)
    .join("");
  return `${line}L100 40L0 40Z`;
};

const stressed = Array.from(
  { length: 160 },
  (_, index) => 18 + 12 * Math.sin(index / 7) + 9 * Math.sin(index * 1.7)
);
const bars = Array.from({ length: 24 }, (_, index) => {
  const height = 6 + ((index * 37) % 31);
  return `M${index * 4.2 + 0.4} ${40 - height}h3.4v${height}h-3.4z`;
}).join("");

const shapes: {
  label: string;
  d: string;
  fade?: HalftoneFillProps["fade"];
  tone?: HalftoneFillProps["tone"];
}[] = [
  { label: "sparse: a low sliver along the baseline", d: area([1, 2, 1, 3, 2]) },
  { label: "typical: the area under a line", d: area([12, 18, 15, 24, 22, 30, 34]) },
  { label: "stressed: 160 jagged points", d: area(stressed) },
  { label: "bars, fading up", d: bars, fade: "up", tone: "ok" },
  {
    label: "a full box fading right",
    d: "M0 0H100V40H0Z",
    fade: "right",
    tone: "warn"
  },
  { label: "a full box fading left", d: "M0 0H100V40H0Z", fade: "left", tone: "bad" },
  { label: "neutral", d: area([30, 26, 28, 20, 14, 16, 8]), tone: "neutral" }
];

export default function Example() {
  return (
    <div
      {...hueScope(250, "pop")}
      className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] items-start gap-x-6 gap-y-8"
    >
      {shapes.map(({ label, d, fade, tone }) => (
        <figure key={label} className="m-0 flex w-full min-w-0 flex-col gap-3">
          <Card variant="framed">
            <div className="h-24">
              <HalftoneFill d={d} viewBox="0 0 100 40" fade={fade} tone={tone} />
            </div>
          </Card>
          <figcaption className="text-muted-foreground text-xs">{label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
