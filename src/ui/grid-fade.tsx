import * as React from "react";

import { cn } from "../lib/utils";

import styles from "./grid-fade.module.css";

export type GridFadeAnchor =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "center";

export type GridFadePattern = "lines" | "dots" | "crosses" | "hatch" | "ticks";

export type GridFadeProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /** Where the grid is fullest. It fades out away from that edge or corner, or out from the center. */
  anchor?: GridFadeAnchor;
  /** Cell size in pixels, rounded to the 4px layout grid. */
  cell?: number;
  /** How far the grid reaches before it has faded out: pixels, or any CSS length such as "60%". Defaults to the whole surface, or half of it from the center. */
  fade?: number | string;
  /** Strength of the lines at the anchor. 0 to 1 mixes the line color toward the surface; 1 to 2 mixes it toward the faint text color, for surfaces where the line token barely reads. */
  intensity?: number;
  tone?: "line" | "hue";
  /** What sits on the grid: hairlines, dots or registration crosses at the intersections, diagonal hatching at the cell pitch, or ruler ticks along the top and left edges. */
  pattern?: GridFadePattern;
  /** Keeps an ellipse in the middle clear, so a message and action centered on the surface never sit on a line. */
  clear?: boolean;
};

const step = 4;

const svg = (width: number, height: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' shape-rendering='crispEdges'>${body}</svg>`
  )}")`;

const corners = (size: number) => [
  [0, 0],
  [size, 0],
  [0, size],
  [size, size]
];

const tiles = (pattern: GridFadePattern, size: number) => {
  if (pattern === "dots")
    return {
      tile: svg(
        size,
        size,
        corners(size)
          .map(([x, y]) => `<rect x='${x - 1}' y='${y - 1}' width='2' height='2'/>`)
          .join("")
      )
    };
  if (pattern === "crosses") {
    const arm = Math.min(4, size / 4);
    return {
      tile: svg(
        size,
        size,
        corners(size)
          .map(
            ([x, y]) =>
              `<rect x='${x - arm}' y='${y}' width='${2 * arm + 1}' height='1'/><rect x='${x}' y='${y - arm}' width='1' height='${2 * arm + 1}'/>`
          )
          .join("")
      )
    };
  }
  if (pattern === "hatch")
    return {
      tile: svg(
        size,
        size,
        `<path d='M-1 ${size + 1}L${size + 1} -1M-1 1L1 -1M${size - 1} ${size + 1}L${size + 1} ${size - 1}' stroke='black' stroke-width='1' shape-rendering='auto'/>`
      )
    };
  if (pattern === "ticks") {
    const span = 4 * size;
    const marks = [0, 1, 2, 3].map((index) => ({ at: index * size, long: index === 0 }));
    return {
      tile: svg(
        span,
        12,
        marks.map(({ at, long }) => `<rect x='${at}' width='1' height='${long ? 12 : 5}'/>`).join("")
      ),
      side: svg(
        12,
        span,
        marks.map(({ at, long }) => `<rect y='${at}' height='1' width='${long ? 12 : 5}'/>`).join("")
      )
    };
  }
  return null;
};

const startOf = (anchor: GridFadeAnchor, axis: "x" | "y") => {
  const [first, second] = anchor.split("-");
  const sides = axis === "x" ? ["left", "right"] : ["top", "bottom"];
  const side = [first, second].find((part) => sides.includes(part));
  if (!side) return "center";
  return side === sides[0] ? "start" : "end";
};

const offset = (length: number, cell: number, start: "start" | "end" | "center", inset: number) => {
  const rest = length % cell;
  if (start === "start") return inset;
  if (start === "end") return (Math.round(rest / step) * step - inset + cell) % cell;
  return Math.floor(rest / 2 / step) * step;
};

/** A square grid of hairlines that fades out across a surface. Decorative only: it fills the nearest positioned container, sits behind its content and never takes pointer events. Lines land on the 4px layout grid, starting from the anchor's edges or centered on the other axes. */
export function GridFade({
  anchor = "top",
  cell = 24,
  fade,
  intensity = 1,
  tone = "line",
  clear,
  pattern = "lines",
  className,
  style,
  ...props
}: GridFadeProps) {
  const size = Math.max(2 * step, Math.round(cell / step) * step);
  const strength = Math.min(1, Math.max(0, intensity));
  const boost = Math.min(1, Math.max(0, intensity - 1));
  const ref = React.useRef<HTMLSpanElement>(null);
  const art = React.useMemo(() => tiles(pattern, size), [pattern, size]);
  const inset = pattern === "dots" || pattern === "crosses" ? Math.round(size / 2 / step) * step : 0;
  const [origin, setOrigin] = React.useState({ x: 0, y: 0 });

  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      const x = offset(node.clientWidth, size, startOf(anchor, "x"), inset);
      const y = offset(node.clientHeight, size, startOf(anchor, "y"), inset);
      setOrigin((last) => (last.x === x && last.y === y ? last : { x, y }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [anchor, size, inset]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="grid-fade"
      data-anchor={anchor}
      data-tone={tone}
      data-clear={clear || undefined}
      data-pattern={pattern}
      className={cn(styles.gridFade, className)}
      style={
        {
          "--grid-fade-cell": `${size}px`,
          "--grid-fade-strength": `${strength * 100}%`,
          "--grid-fade-boost": `${boost * 100}%`,
          "--grid-fade-x": `${origin.x}px`,
          "--grid-fade-y": `${origin.y}px`,
          ...(art ? { "--grid-fade-tile": art.tile } : null),
          ...(art?.side ? { "--grid-fade-side": art.side } : null),
          ...(fade === undefined
            ? null
            : { "--grid-fade-length": typeof fade === "number" ? `${fade}px` : fade }),
          ...style
        } as React.CSSProperties
      }
      {...props}
    />
  );
}
