import { hueScope } from "@novic-vault/cipher/lib/hue";
import { StatCard } from "@novic-vault/cipher/ui/stat-card";
import { StatCardChart } from "@novic-vault/cipher/ui/stat-card-chart";

const busy = Array.from({ length: 90 }, (_, index) =>
  Math.round(
    4_200_000_000 + 900_000_000 * Math.sin(index / 6) + 350_000_000 * Math.sin(index * 1.3)
  )
);

export default function Example() {
  return (
    <div {...hueScope(150)} className="flex w-full min-w-0 flex-col gap-4">
      <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] items-start gap-4">
        <StatCard
          label="Pending renewals"
          value="0"
          note="No data yet"
          chartPlacement="bleed"
          chart={<StatCardChart data={[]} label="Pending renewals" fill="halftone" />}
        />
        <StatCard
          label="Issuing authorities"
          value="40"
          note="Flat for 7 days"
          chartPlacement="bleed"
          chart={
            <StatCardChart
              data={[40, 40, 40, 40, 40, 40, 40]}
              label="Issuing authorities"
              fill="halftone"
            />
          }
        />
        <StatCard
          label="Certificates"
          value="12,240"
          note="Up 2% over 7 days"
          chartPlacement="bleed"
          chart={
            <StatCardChart
              data={[12000, 12030, 12010, 12090, 12150, 12190, 12240]}
              label="Certificates"
              tone="ok"
              fill="halftone"
            />
          }
        />
        <StatCard
          label="Failed renewals"
          value="980"
          tone="bad"
          note="One spike on Tuesday"
          chartPlacement="bleed"
          chart={
            <StatCardChart
              data={[0, 2, 1, 980, 3, 0, 1]}
              label="Failed renewals"
              tone="bad"
              fill="halftone"
            />
          }
        />
        <StatCard
          label="Certificate validations across every production, staging and disaster recovery environment"
          value="4.81B"
          note="Per day over the last 90 days, across 14 issuing authorities"
          chartPlacement="bleed"
          chartSize="md"
          chart={
            <StatCardChart
              data={busy}
              label="Certificate validations per day"
              curve="step"
              fill="halftone"
            />
          }
        />
      </div>
      <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] items-start gap-4">
        <StatCard
          label="Issuing authorities"
          value="40"
          note="Flat for 7 days, fit to the data"
          chartPlacement="bleed"
          chart={
            <StatCardChart
              data={[40, 40, 40, 40, 40, 40, 40]}
              label="Issuing authorities"
              fill="halftone"
              domain="fit"
            />
          }
        />
        <StatCard
          label="Certificates"
          value="12,240"
          note="Up 2% over 7 days, fit to the data"
          chartPlacement="bleed"
          chart={
            <StatCardChart
              data={[12000, 12030, 12010, 12090, 12150, 12190, 12240]}
              label="Certificates"
              tone="ok"
              fill="halftone"
              domain="fit"
            />
          }
        />
        <StatCard
          label="Failed renewals"
          value="980"
          note="One spike on Tuesday, fit to the data"
          chartPlacement="bleed"
          chart={
            <StatCardChart
              data={[0, 2, 1, 980, 3, 0, 1]}
              label="Failed renewals"
              tone="bad"
              fill="halftone"
              domain="fit"
            />
          }
        />
      </div>
    </div>
  );
}
