import { StatCard, StatGroup } from "@novic-vault/cipher/ui/stat-card";
import { StatCardChart } from "@novic-vault/cipher/ui/stat-card-chart";

const inventory = "#/components/stat-card";

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <StatGroup aria-label="Secret scanning">
          <StatCard label="Open findings" value="3" icon="alert-c" tone="bad" note="2 new today" />
          <StatCard label="Resolved" value="0" icon="check-c" note="None resolved yet" />
        </StatGroup>
        <figcaption className="text-muted-foreground text-xs">{"two stats, one empty"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <StatGroup aria-label="Certificates">
          <StatCard
            label="Total certificates"
            value="1,284"
            icon="cert"
            delta="+46"
            trend="up"
            note="issued in 7 days"
            link={{ href: inventory }}
            chartPlacement="bleed"
            chart={
              <StatCardChart
                data={[1180, 1192, 1201, 1215, 1230, 1238, 1251, 1262, 1270, 1284]}
                label="Total certificates over 30 days"
              />
            }
          />
          <StatCard
            label="Active"
            value="1,198"
            icon="check-c"
            tone="ok"
            note="93% of total"
            link={{ href: inventory }}
            chartPlacement="bleed"
            chart={
              <StatCardChart
                data={[1102, 1110, 1121, 1130, 1150, 1158, 1166, 1180, 1189, 1198]}
                label="Active certificates over 30 days"
              />
            }
          />
          <StatCard
            label="Expiring soon"
            value="38"
            icon="clock"
            tone="warn"
            note="3% of total"
            link={{ href: inventory }}
            chartPlacement="bleed"
            chart={
              <StatCardChart
                data={[22, 25, 24, 29, 31, 30, 34, 33, 36, 38]}
                label="Certificates expiring soon over 30 days"
                curve="step"
              />
            }
          />
          <StatCard
            label="Expired"
            value="12"
            icon="alert-c"
            tone="bad"
            note="1% of total"
            link={{ href: inventory }}
            chartPlacement="bleed"
            chart={
              <StatCardChart
                data={[18, 17, 17, 15, 15, 14, 13, 13, 12, 12]}
                label="Expired certificates over 30 days"
                curve="step"
              />
            }
          />
          <StatCard
            label="Revoked"
            value="36"
            icon="lock"
            note="3% of total"
            link={{ href: inventory }}
            chartPlacement="bleed"
            chart={
              <StatCardChart
                data={[30, 30, 31, 31, 33, 33, 34, 35, 35, 36]}
                label="Revoked certificates over 30 days"
                curve="step"
              />
            }
          />
        </StatGroup>
        <figcaption className="text-muted-foreground text-xs">
          {"five stats with charts, linked"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <StatGroup aria-label="Machine identity usage">
          <StatCard
            label="Machine identities authenticated across every production environment"
            value={<span title="1,204,388">1.2M</span>}
            delta="+182,940"
            trend="up"
            note="vs last month"
          />
          <StatCard
            label="Secret reads by Kubernetes operators and CI pipelines"
            value={<span title="98,412,006">98.4M</span>}
            delta="+12.4%"
            trend="up"
            note="Last 30 days"
          />
          <StatCard
            label="Dynamic secret leases issued for database credentials"
            value={<span title="4,830,112">4.8M</span>}
            note="Across 214 projects"
          />
          <StatCard
            label="Failed authentication attempts"
            value="27,904"
            icon="alert"
            tone="bad"
            delta="+311%"
            trend="up"
            deltaTone="bad"
            note="Mostly from 3 identities"
          />
          <StatCard label="Rotations overdue" value="0" note="None in 90 days" />
          <StatCard
            label="Estimated annual spend on brokered requests"
            value="$12,480,000"
            error="Couldn't load"
          />
        </StatGroup>
        <figcaption className="text-muted-foreground text-xs">
          {"six stats, long labels and huge values"}
        </figcaption>
      </figure>
    </div>
  );
}
