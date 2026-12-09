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
  /** Keeps an ellipse in the middle clear, so a message and action centered on the surface never sit on a line. */
  clear?: boolean;
};

const step = 4;

const startOf = (anchor: GridFadeAnchor, axis: "x" | "y") => {
  const [first, second] = anchor.split("-");
  const sides = axis === "x" ? ["left", "right"] : ["top", "bottom"];
  const side = [first, second].find((part) => sides.includes(part));
  if (!side) return "center";
  return side === sides[0] ? "start" : "end";
};

const offset = (length: number, cell: number, start: "start" | "end" | "center") => {
  const rest = length % cell;
  if (start === "start") return 0;
  if (start === "end") return Math.round(rest / step) * step;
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
  className,
  style,
  ...props
}: GridFadeProps) {
  const size = Math.max(2 * step, Math.round(cell / step) * step);
  const strength = Math.min(1, Math.max(0, intensity));
  const boost = Math.min(1, Math.max(0, intensity - 1));
  const ref = React.useRef<HTMLSpanElement>(null);
  const [origin, setOrigin] = React.useState({ x: 0, y: 0 });

  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      const x = offset(node.clientWidth, size, startOf(anchor, "x"));
      const y = offset(node.clientHeight, size, startOf(anchor, "y"));
      setOrigin((last) => (last.x === x && last.y === y ? last : { x, y }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [anchor, size]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="grid-fade"
      data-anchor={anchor}
      data-tone={tone}
      data-clear={clear || undefined}
      className={cn(styles.gridFade, className)}
      style={
        {
          "--grid-fade-cell": `${size}px`,
          "--grid-fade-strength": `${strength * 100}%`,
          "--grid-fade-boost": `${boost * 100}%`,
          "--grid-fade-x": `${origin.x}px`,
          "--grid-fade-y": `${origin.y}px`,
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
