import * as React from "react";

import { useScheme } from "../scope";
import { cn } from "../lib/utils";

import styles from "./halftone.module.css";

export type HalftoneAnchor =
  "top-left" | "top-right" | "bottom-left" | "bottom-right";

export type HalftoneProps = Omit<
  React.ComponentPropsWithoutRef<"span">,
  "children"
> & {
  anchor?: HalftoneAnchor;
  reach?: number;
  depth?: number;
  density?: number;
  intensity?: number;
  tone?: "hue" | "accent" | "ink";
  /** Warps the falloff and the dither thresholds with coherent noise, so each seed gets its own texture. The same seed always draws the same pattern. */
  seed?: string | number;
  /** Where the wash may reach. header keeps a top-anchored wash inside the card's header, clear of its body and footer. */
  bounds?: "surface" | "header";
  /** Caps the corner at this many halftone cells across and down, at rest and on hover. */
  size?: number;
  /** Caps the corner at this many pixels across, at rest and on hover, such as 160 for a 160x96 box. Rounds down to whole cells. */
  width?: number;
  /** Caps the corner at this many pixels down, at rest and on hover. Rounds down to whole cells. */
  height?: number;
  /** Cells shimmer in a slow wave travelling out from the anchor. Off under reduced motion. */
  ambient?: boolean;
};

const bayer = (size: number): number[][] => {
  if (size === 1) return [[0]];
  const half = bayer(size / 2);
  const span = half.length;
  return Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => {
      const value = 4 * half[y % span][x % span];
      if (y < span) return x < span ? value : value + 2;
      return x < span ? value + 3 : value + 1;
    }),
  );
};
const thresholdsFor = (size: number) =>
  bayer(size).map((row) =>
    row.map((value) => (value + 0.5) / (size * size)),
  );
const thresholds = thresholdsFor(8);
const fillThresholds = thresholdsFor(4);
const alphaSteps = 12;
const hoverScale = 1.5;
const phases = 6;
const overshoot = 1.35;

const perlin = (seed: string | number) => {
  let state = [...String(seed)].reduce(
    (hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619),
    2166136261,
  );
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const table = Array.from({ length: 256 }, (_, index) => index);
  for (let index = 255; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [table[index], table[swap]] = [table[swap], table[index]];
  }
  const hash = (x: number, y: number) => table[(table[x & 255] + y) & 255];
  const gradient = (corner: number, x: number, y: number) =>
    (corner & 1 ? x : -x) + (corner & 2 ? y : -y);
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x: number, y: number) => {
    const cellX = Math.floor(x);
    const cellY = Math.floor(y);
    const dx = x - cellX;
    const dy = y - cellY;
    const u = fade(dx);
    const top =
      gradient(hash(cellX, cellY), dx, dy) * (1 - u) +
      gradient(hash(cellX + 1, cellY), dx - 1, dy) * u;
    const bottom =
      gradient(hash(cellX, cellY + 1), dx, dy - 1) * (1 - u) +
      gradient(hash(cellX + 1, cellY + 1), dx - 1, dy - 1) * u;
    return top + (bottom - top) * fade(dy);
  };
};

type DitherCell = { x: number; y: number; falloff: number; jitter?: number; phase?: number };

const ditherPaths = (
  columns: number,
  rows: number,
  {
    density,
    gamma,
    cell,
    sample,
    matrix = thresholds,
    dot = cell,
  }: {
    density: number;
    gamma: number;
    cell: number;
    sample: (column: number, row: number) => DitherCell;
    matrix?: number[][];
    dot?: number;
  },
) => {
  const steps = new Map<
    string,
    { opacity: number; phase: number; d: string[] }
  >();
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const { x, y, falloff, jitter = 0, phase = 0 } = sample(column, row);
      const threshold = Math.min(
        63.5 / 64,
        Math.max(
          0.5 / 64,
          matrix[row % matrix.length][column % matrix.length] + jitter,
        ),
      );
      if (density * falloff ** gamma <= threshold) continue;
      const step = Math.round(falloff * alphaSteps);
      if (!step) continue;
      const key = `${step}-${phase}`;
      const path = steps.get(key) ?? {
        opacity: step / alphaSteps,
        phase,
        d: [],
      };
      path.d.push(`M${x} ${y}h${dot}v${dot}h-${dot}z`);
      steps.set(key, path);
    }
  }
  return [...steps].map(([key, path]) => ({
    ...path,
    key,
    d: path.d.join(""),
  }));
};

const cellPaths = (
  width: number,
  height: number,
  {
    anchor,
    reach,
    depth,
    density,
    gamma,
    cell,
    limit,
    noise,
  }: {
    anchor: HalftoneAnchor;
    reach: number;
    depth: number;
    density: number;
    gamma: number;
    cell: number;
    limit: { width: number; height: number };
    noise?: (x: number, y: number) => number;
  },
) => {
  const reachX = Math.min(reach, limit.width);
  const reachY = Math.min(height * depth, limit.height);
  const columns = Math.ceil(Math.min(width, reachX) / cell);
  const rows = Math.ceil(Math.min(height, reachY) / cell);
  const fromRight = anchor.endsWith("right");
  const fromBottom = anchor.startsWith("bottom");
  return ditherPaths(columns, rows, {
    density,
    gamma,
    cell,
    sample: (column, row) => {
      const warp = noise ? 0.3 * noise(column / 5, row / 5) : 0;
      const distance =
        Math.hypot(
          ((column + 0.5) * cell) / reachX,
          ((row + 0.5) * cell) / reachY,
        ) + warp;
      const wave =
        (column + row) / 3 +
        (noise ? 2 * noise(column / 4 + 7.1, row / 4 + 3.9) : 0);
      return {
        x: fromRight ? width - (column + 1) * cell : column * cell,
        y: fromBottom ? height - (row + 1) * cell : row * cell,
        falloff: Math.min(1, Math.max(0, 1 - distance)),
        jitter: noise ? 0.25 * noise(column / 2 + 31.7, row / 2 + 17.3) : 0,
        phase: ((Math.floor(wave) % phases) + phases) % phases,
      };
    },
  });
};

const wholeCells = (pixels: number | undefined, cell: number) =>
  pixels === undefined ? Infinity : Math.floor(pixels / cell) * cell;

const readNumber = (element: Element, property: string, fallback: number) => {
  const value = Number.parseFloat(
    getComputedStyle(element).getPropertyValue(property),
  );
  return Number.isFinite(value) ? value : fallback;
};

/** Ordered-dither corner wash. Place it as the first child of the surface it decorates; it sizes itself to that parent and sits under its content. Inside a Card, hovering the card grows the wash outward from its anchor at the same cell size and raises its strength. */
export function Halftone({
  anchor = "top-right",
  reach = 216,
  depth = 1.5,
  density = 1,
  intensity = 1,
  tone = "hue",
  seed,
  bounds = "surface",
  size,
  width,
  height,
  ambient = false,
  className,
  style,
  ref,
  ...props
}: HalftoneProps & { ref?: React.Ref<HTMLSpanElement> }) {
  const scheme = useScheme();
  const own = React.useRef<HTMLSpanElement>(null);
  const [box, setBox] = React.useState<{
    width: number;
    height: number;
    top: number;
    left: number;
    gamma: number;
    cell: number;
    limitWidth: number;
    limitHeight: number;
  }>();
  React.useImperativeHandle(ref, () => own.current as HTMLSpanElement);
  React.useLayoutEffect(() => {
    const element = own.current;
    const parent = element?.parentElement;
    if (!element || !parent) return undefined;
    const header =
      bounds === "header" && anchor.startsWith("top")
        ? parent.querySelector<HTMLElement>(
            ':scope > [data-slot="card-header"], :scope > [data-slot="card-inset"] > [data-slot="card-header"]',
          )
        : null;
    const measure = () => {
      const parentStyle = getComputedStyle(parent);
      const cell = Math.max(
        1,
        readNumber(element, "--cipher-size-halftone-cell", 8),
      );
      const cap = size ? size * cell : Infinity;
      const headerBottom = header
        ? header.getBoundingClientRect().bottom -
          parent.getBoundingClientRect().top -
          parent.clientTop
        : Infinity;
      const next = {
        width: parent.clientWidth,
        height: parent.clientHeight,
        top: Number.parseFloat(parentStyle.paddingTop) || 0,
        left: Number.parseFloat(parentStyle.paddingLeft) || 0,
        gamma: readNumber(element, "--cipher-halftone-gamma", 1),
        cell,
        limitWidth: Math.min(parent.clientWidth, cap, wholeCells(width, cell)),
        limitHeight: Math.min(
          Math.round(Math.min(parent.clientHeight, cap, headerBottom)),
          wholeCells(height, cell),
        ),
      };
      setBox((previous) =>
        previous &&
        (Object.keys(next) as (keyof typeof next)[]).every(
          (key) => previous[key] === next[key],
        )
          ? previous
          : next,
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    if (header) observer.observe(header);
    return () => observer.disconnect();
  }, [scheme, bounds, size, width, height, anchor]);
  const layers = React.useMemo(() => {
    if (!box?.width || !box.height) return undefined;
    const noise = seed === undefined ? undefined : perlin(seed);
    const limit = { width: box.limitWidth, height: box.limitHeight };
    const shared = { anchor, depth, gamma: box.gamma, limit, noise };
    return {
      rest: cellPaths(box.width, box.height, {
        ...shared,
        reach,
        density,
        cell: box.cell,
      }),
      hover: cellPaths(box.width, box.height, {
        ...shared,
        reach: reach * hoverScale,
        depth: depth * hoverScale,
        density: density * 1.25,
        cell: box.cell,
      }),
    };
  }, [box, anchor, reach, depth, density, seed]);
  const extent = (scale: number) =>
    box && {
      x: Math.min(reach * scale, box.limitWidth) * overshoot + box.cell,
      y:
        Math.min(box.height * depth * scale, box.limitHeight) * overshoot +
        box.cell,
    };
  const rest = extent(1);
  const grown = extent(hoverScale);
  return (
    <span
      ref={own}
      aria-hidden="true"
      data-slot="halftone"
      data-tone={tone}
      className={cn(styles.halftone, className)}
      style={{
        ...style,
        width: box?.width,
        height: box?.height,
        marginTop: box ? -box.top : undefined,
        marginLeft: box ? -box.left : undefined,
        ["--halftone-intensity" as string]: intensity,
        ...(box &&
          rest &&
          grown && {
            ["--halftone-at" as string]: `${anchor.endsWith("right") ? box.width : 0}px ${anchor.startsWith("bottom") ? box.height : 0}px`,
            ["--halftone-rest" as string]: `${rest.x}px ${rest.y}px`,
            ["--halftone-grown" as string]: `${grown.x}px ${grown.y}px`,
          }),
      }}
      {...props}
    >
      {box &&
        layers &&
        (["rest", "hover"] as const).map((layer) => (
          <span key={layer} className={cn(styles.layer, styles[layer])}>
            {(ambient
              ? Array.from({ length: phases }, (_, phase) => phase)
              : [undefined]
            ).map((phase) => (
              <svg
                key={phase ?? "all"}
                width={box.width}
                height={box.height}
                shapeRendering="crispEdges"
                focusable="false"
                className={phase === undefined ? undefined : styles.ambient}
                style={
                  phase === undefined
                    ? undefined
                    : {
                        animationDelay: `calc(var(--halftone-wave) * ${-phase / phases})`,
                      }
                }
              >
                {layers[layer]
                  .filter((path) => phase === undefined || path.phase === phase)
                  .map((path) => (
                    <path key={path.key} d={path.d} fillOpacity={path.opacity} />
                  ))}
              </svg>
            ))}
          </span>
        ))}
    </span>
  );
}
Halftone.displayName = "Halftone";

export type HalftoneFillProps = Omit<
  React.ComponentPropsWithoutRef<"span">,
  "children"
> & {
  /** The shape to fill, as SVG path data in viewBox coordinates. */
  d: string;
  /** The coordinate space of d, as in SVG, such as "0 0 100 40". It stretches to the fill's box; the cells stay square at the cell size. */
  viewBox: string;
  /** The direction the cells thin out in, across the shape from its dense edge to the opposite one. down thins toward the bottom edge, as under a chart line. */
  fade?: "down" | "up" | "left" | "right";
  tone?: "hue" | "ok" | "warn" | "bad" | "neutral";
  /** Edge of one cell in pixels. Each cell draws a square one pixel smaller, so neighbors keep a 1px gap. */
  cell?: number;
};

/** Ordered-dither fill inside a shape. It takes the size of its container and stretches the shape to that box. A cell is drawn whole when its center falls inside the shape, so every cell stays square, and cells thin out along one direction. Only whole cells fit the box: the grid starts at the dense edge and is centered across the fade. Static and decorative. */
export function HalftoneFill({
  d,
  viewBox,
  fade = "down",
  tone = "hue",
  cell: cellSize = 4,
  className,
  ref,
  ...props
}: HalftoneFillProps & { ref?: React.Ref<HTMLSpanElement> }) {
  const scheme = useScheme();
  const own = React.useRef<HTMLSpanElement>(null);
  const shapeRef = React.useRef<SVGPathElement>(null);
  const [box, setBox] = React.useState<{
    width: number;
    height: number;
    gamma: number;
    cell: number;
  }>();
  React.useImperativeHandle(ref, () => own.current as HTMLSpanElement);
  React.useLayoutEffect(() => {
    const element = own.current;
    if (!element) return undefined;
    const measure = () => {
      const next = {
        width: element.clientWidth,
        height: element.clientHeight,
        gamma: readNumber(element, "--cipher-halftone-gamma", 1),
        cell: Math.max(2, Math.round(cellSize)),
      };
      setBox((previous) =>
        previous &&
        (Object.keys(next) as (keyof typeof next)[]).every(
          (key) => previous[key] === next[key],
        )
          ? previous
          : next,
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [scheme, cellSize]);
  const [minX = 0, minY = 0, spanX = 1, spanY = 1] = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const vertical = fade === "down" || fade === "up";
  const fromEnd = fade === "up" || fade === "left";
  const [paths, setPaths] = React.useState<ReturnType<typeof ditherPaths>>();
  React.useLayoutEffect(() => {
    const shape = shapeRef.current;
    if (!box?.width || !box.height || !shape || spanX <= 0 || spanY <= 0) {
      setPaths(undefined);
      return;
    }
    const { width, height, cell, gamma } = box;
    const scaleX = spanX / width;
    const scaleY = spanY / height;
    const rect = shape.getBBox();
    const start = vertical
      ? (rect.y - minY) / scaleY
      : (rect.x - minX) / scaleX;
    const extent = Math.max(
      cell,
      vertical ? rect.height / scaleY : rect.width / scaleX,
    );
    const columns = Math.floor(width / cell);
    const rows = Math.floor(height / cell);
    const offsetX = Math.floor((width - columns * cell) / 2);
    const offsetY = Math.floor((height - rows * cell) / 2);
    const point = new DOMPoint();
    setPaths(
      ditherPaths(columns, rows, {
        density: 1,
        gamma,
        cell,
        matrix: fillThresholds,
        dot: cell - 1,
        sample: (column, row) => {
          const x = vertical
            ? offsetX + column * cell
            : fromEnd
              ? width - (column + 1) * cell
              : column * cell;
          const y = vertical
            ? fromEnd
              ? height - (row + 1) * cell
              : row * cell
            : offsetY + row * cell;
          point.x = minX + (x + cell / 2) * scaleX;
          point.y = minY + (y + cell / 2) * scaleY;
          if (!shape.isPointInFill(point)) return { x, y, falloff: 0 };
          const center = (vertical ? y : x) + cell / 2;
          const travel = fromEnd
            ? start + extent - center
            : center - start;
          return {
            x,
            y,
            falloff: Math.min(1, Math.max(0, 1 - travel / extent)),
          };
        },
      }),
    );
  }, [box, d, vertical, fromEnd, minX, minY, spanX, spanY]);
  return (
    <span
      ref={own}
      aria-hidden="true"
      data-slot="halftone-fill"
      data-tone={tone}
      className={cn(styles.fill, className)}
      {...props}
    >
      {box && (
        <svg
          width={box.width}
          height={box.height}
          shapeRendering="crispEdges"
          focusable="false"
        >
          <defs>
            <path ref={shapeRef} d={d} />
          </defs>
          {paths?.map((path) => (
            <path key={path.key} d={path.d} fillOpacity={path.opacity} />
          ))}
        </svg>
      )}
    </span>
  );
}
HalftoneFill.displayName = "HalftoneFill";
