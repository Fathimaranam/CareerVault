import { useId } from "react";
import { colouringStrokes, wobblyLine, type Point } from "./strokes";

// The crayon that every illustration is drawn with. New drawings should use only
// these three parts, so that they all look like the same hand made them.

type WaxColor =
  | "sage"
  | "sage-dark"
  | "sage-soft"
  | "clay"
  | "brown"
  | "cream"
  | "paper"
  | "ink";

const wax = (color: WaxColor) => `var(--wax-${color})`;

/** Size and position settings that every drawing accepts. */
export type DrawingProps = {
  /** Width in pixels. */
  size: number;
  className?: string;
};

type CrayonDrawingProps = DrawingProps & {
  /** Size of the drawing's own coordinate space. */
  width: number;
  height: number;
  children: React.ReactNode;
};

/**
 * The paper of one drawing. It roughens the edges and lets the page show through
 * as small specks. Drawings are decorative, so screen readers skip them.
 */
export function CrayonDrawing({
  size,
  className = "",
  width,
  height,
  children,
}: CrayonDrawingProps) {
  const filterId = useId();
  // Keeps the grain equally fine on screen, however large the drawing is.
  const scale = size / width;
  // How far the edges wander, in pixels. Small drawings would fall apart at the
  // full amount.
  const roughness = Math.min(3.4, 1.2 + size / 90);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={size}
      height={Math.round(height * scale)}
      className={`h-auto max-w-full ${className}`}
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <filter
        id={filterId}
        x="-12%"
        y="-12%"
        width="124%"
        height="124%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.32 * scale}
          numOctaves={2}
          seed={8}
          result="edge"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="edge"
          scale={roughness / scale}
          xChannelSelector="R"
          yChannelSelector="G"
          result="rough"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency={0.55 * scale}
          numOctaves={2}
          seed={31}
          result="grain"
        />
        <feColorMatrix
          in="grain"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.6 0 0 0 2.75"
          result="specks"
        />
        <feComposite in="rough" in2="specks" operator="in" />
      </filter>
      <g filter={`url(#${filterId})`}>{children}</g>
    </svg>
  );
}

type ShapeProps = {
  points: readonly Point[];
  color: WaxColor;
  /** Choose a different number for each part, so that no two look alike. */
  seed: number;
  /** Direction of the colouring strokes, in degrees. */
  angle?: number;
  outline?: WaxColor;
};

/** An area coloured in with crayon: a light first layer, then visible strokes. */
export function Shape({ points, color, seed, angle = -38, outline }: ShapeProps) {
  return (
    <>
      <path
        d={wobblyLine(points, seed, true)}
        fill={`color-mix(in srgb, ${wax(color)} 70%, var(--color-canvas))`}
      />
      <path
        d={colouringStrokes(points, { seed, angle, gap: 4.6 })}
        stroke={wax(color)}
        strokeWidth={3.6}
      />
      {outline && (
        <path
          d={wobblyLine(points, seed + 50, true)}
          stroke={wax(outline)}
          strokeWidth={2.4}
        />
      )}
    </>
  );
}

type LineProps = {
  points: readonly Point[];
  color: WaxColor;
  seed: number;
  width?: number;
};

export function Line({ points, color, seed, width = 3 }: LineProps) {
  return (
    <path
      d={wobblyLine(points, seed)}
      stroke={wax(color)}
      strokeWidth={width}
    />
  );
}
