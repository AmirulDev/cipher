import * as React from "react";

import { isDev } from "../lib/dev";
import { useInFrame } from "../lib/frame-context";
import type { CipherLinkProps } from "../lib/link";
import { cn } from "../lib/utils";
import { Card, CardContent, CardLink } from "./card";
import { Icon, type IconSource } from "./icon";
import { Media } from "./item";
import { Skeleton } from "./skeleton";
import { StatusText } from "./text";

import styles from "./stat-card.module.css";

const trendIcon = {
  up: "arrow-up",
  down: "arrow-down",
  flat: "minus"
} as const;
const trendTone = { up: "ok", down: "bad", flat: "neutral" } as const;
const chartHeight = { sm: 92, md: 168 } as const;
const fullNumber = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });
const compactNumber = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1
});

/** The pixel height of the StatCard chart band the chart sits in, for chart components that fill it. */
export const StatCardChartHeight = React.createContext<number>(chartHeight.sm);

export type StatCardProps = Omit<
  React.ComponentProps<typeof Card>,
  "title" | "badges" | "description" | "hint" | "action" | "children"
> & {
  label: React.ReactNode;
  value: React.ReactNode;
  /** For a number value: full groups its digits ("1,284,903"), compact abbreviates it ("1.3M") and keeps the full value as its title and accessible name. */
  format?: "full" | "compact";
  icon?: IconSource;
  /** Tone of the icon, for a metric that needs attention. */
  tone?: "ok" | "warn" | "bad" | "info";
  /** The change since the last period, such as "+12%". Its text carries the direction; the arrow is decoration. */
  delta?: React.ReactNode;
  trend?: "up" | "down" | "flat";
  /** Defaults to ok for up, bad for down and neutral for flat; set it for a metric where up is bad. */
  deltaTone?: "ok" | "bad" | "neutral";
  /** A short line under the value: what the number counts, the comparison period, or a link. */
  note?: React.ReactNode;
  /** Makes the whole card a link, named by the label. */
  link?: CipherLinkProps["link"];
  loading?: boolean;
  /** Replaces the value with this message when the metric failed to load. */
  error?: React.ReactNode;
  /** A control under the note, such as the setup button of a metric that isn't set up yet. */
  action?: React.ReactNode;
  /** A chart after the value, usually a StatCardChart. Hidden while loading or failed. */
  chart?: React.ReactNode;
  /** "bleed" runs the chart to the card's left, right and bottom edges; "inset" keeps it inside the padding. */
  chartPlacement?: "inset" | "bleed";
  /** The chart band's height: sm is 92px, md is 168px. */
  chartSize?: keyof typeof chartHeight;
};

export function StatCard({
  label,
  value,
  format = "full",
  icon,
  tone,
  delta,
  trend = "flat",
  deltaTone,
  note,
  link,
  loading = false,
  error,
  action,
  chart,
  chartPlacement = "inset",
  chartSize = "sm",
  footer,
  footerPlacement,
  variant,
  className,
  ...props
}: StatCardProps) {
  const inFrame = useInFrame("StatCard");
  const id = React.useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const failed = error !== undefined && error !== null && error !== false;
  let shown = value;
  let full: string | undefined;
  if (typeof value === "number") {
    full = fullNumber.format(value);
    shown = format === "compact" ? compactNumber.format(value) : full;
  }
  const abbreviated = full !== undefined && shown !== full;
  const body = (
    <>
      <div className={styles.head}>
        <span id={labelId} className={styles.label}>
          {link ? (
            <CardLink link={link} aria-describedby={valueId}>
              {label}
            </CardLink>
          ) : (
            label
          )}
        </span>
        {icon && <Media icon={icon} size="sm" tone={tone} aria-hidden />}
      </div>
      {loading ? (
        <Skeleton className={styles.valueSkeleton} />
      ) : failed ? (
        <div className={styles.error}>
          <StatusText tone="bad" icon="alert">
            {error}
          </StatusText>
        </div>
      ) : (
        <div
          id={valueId}
          data-slot="stat-card-value"
          className={styles.value}
          title={abbreviated ? full : undefined}
        >
          {abbreviated ? (
            <>
              <span aria-hidden>{shown}</span>
              <span className="sr-only">{full}</span>
            </>
          ) : (
            shown
          )}
        </div>
      )}
      {!loading && !failed && (delta !== undefined || note !== undefined) && (
        <div className={styles.foot}>
          {delta !== undefined && (
            <span
              data-slot="stat-card-delta"
              data-tone={deltaTone ?? trendTone[trend]}
              className={styles.delta}
            >
              <Icon name={trendIcon[trend]} aria-hidden />
              {delta}
            </span>
          )}
          {note !== undefined && <span className={styles.note}>{note}</span>}
        </div>
      )}
      {!loading && !failed && action !== undefined && <div className={styles.action}>{action}</div>}
      {!loading && !failed && chart !== undefined && (
        <div
          data-slot="stat-card-chart"
          data-placement={chartPlacement}
          className={styles.chart}
          style={{ height: chartHeight[chartSize] }}
        >
          <StatCardChartHeight value={chartHeight[chartSize]}>{chart}</StatCardChartHeight>
        </div>
      )}
    </>
  );
  return (
    <Card
      data-slot="stat-card"
      role="group"
      aria-labelledby={labelId}
      aria-busy={loading || undefined}
      variant={variant ?? (inFrame ? "plain" : "framed")}
      footer={footer}
      footerPlacement={footerPlacement}
      className={cn(styles.statCard, className)}
      {...props}
    >
      {footer === undefined ? (
        <CardContent className={styles.body}>{body}</CardContent>
      ) : (
        <div className={styles.body}>{body}</div>
      )}
    </Card>
  );
}

export type StatGroupProps = Omit<React.ComponentProps<"div">, "children" | "title"> & {
  /** Two to six StatCards. They drop their own frames and share this one, with a divider between each. */
  children: React.ReactNode;
};

/** Sets two to six StatCards side by side in one frame. A container too narrow to give each its own column puts them two to a row, compact and without charts, and one to a row on the narrowest. */
export function StatGroup({ className, children, ...props }: StatGroupProps) {
  const body = React.useRef<HTMLDivElement>(null);
  const warned = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!isDev) return;
    const count = body.current?.childElementCount ?? 0;
    if (count === warned.current || (count >= 2 && count <= 6)) return;
    warned.current = count;
    console.warn(`StatGroup holds two to six StatCards; it has ${count}.`);
  });
  return (
    <Card
      variant="framed"
      data-slot="stat-group"
      className={cn(styles.group, className)}
      {...props}
    >
      <CardContent ref={body} className={styles.groupBody}>
        {children}
      </CardContent>
    </Card>
  );
}
