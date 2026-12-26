// Turns simple corner points into the uneven strokes of a crayon.
//
// The unevenness comes from a "seed": a number that always produces the same
// sequence of random-looking values. A drawing is therefore identical every
// time it is rendered.

export type Point = readonly [x: number, y: number];

function createRandom(seed: number) {
  let state = Math.imul(seed + 1, 0x9e3779b1);
  // Returns a value from -1 to 1 (the "mulberry32" method).
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;
const pair = (x: number, y: number) => `${round(x)} ${round(y)}`;

/** A line through the points that never runs quite straight. */
export function wobblyLine(
  points: readonly Point[],
  seed: number,
  closed = false,
) {
  const random = createRandom(seed);
  // Small shapes have short sides. Moving their corners less keeps them readable.
  const [first, second] = points;
  const firstSide = Math.hypot(second[0] - first[0], second[1] - first[1]);
  const shift = Math.min(0.9, firstSide * 0.09);
  const corners = points.map(
    ([x, y]) => [x + random() * shift, y + random() * shift] as const,
  );
  if (closed) corners.push(corners[0]);

  let path = `M${pair(...corners[0])}`;
  for (let i = 1; i < corners.length; i++) {
    const [fromX, fromY] = corners[i - 1];
    const [toX, toY] = corners[i];
    // Bends the middle of each side a little. Longer sides bend more.
    const bend = Math.min(2.2, Math.hypot(toX - fromX, toY - fromY) * 0.035);
    const middleX = (fromX + toX) / 2 + random() * bend;
    const middleY = (fromY + toY) / 2 + random() * bend;
    path += `Q${pair(middleX, middleY)} ${pair(toX, toY)}`;
  }
  return path;
}

/**
 * Colours a shape in with strokes going back and forth, like a hand would.
 * Some strokes stop short of the edge and some go slightly over it.
 */
export function colouringStrokes(
  points: readonly Point[],
  { seed, angle, gap }: { seed: number; angle: number; gap: number },
) {
  const random = createRandom(seed);
  const cos = Math.cos((angle * Math.PI) / 180);
  const sin = Math.sin((angle * Math.PI) / 180);

  // Turn the shape so that the strokes can be worked out as level lines, and
  // turn each result back again.
  const turned = points.map(([x, y]) => [x * cos + y * sin, y * cos - x * sin]);
  const turnBack = (x: number, y: number) =>
    pair(x * cos - y * sin, x * sin + y * cos);

  const heights = turned.map(([, y]) => y);
  const bottom = Math.max(...heights);
  let path = "";
  let leftToRight = true;

  for (let y = Math.min(...heights) + gap / 2; y < bottom; ) {
    // Where this level line enters and leaves the shape.
    const edges: number[] = [];
    turned.forEach(([x1, y1], i) => {
      const [x2, y2] = turned[(i + 1) % turned.length];
      if (y1 <= y !== y2 <= y) edges.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    });
    const start = Math.min(...edges) + 1.6 + random() * 1.8;
    const end = Math.max(...edges) - 1.6 + random() * 1.8;

    if (edges.length > 1 && end > start) {
      const [from, to] = leftToRight ? [start, end] : [end, start];
      path += `${path ? "L" : "M"}${turnBack(from, y + random() * 0.8)}`;
      path += `Q${turnBack((from + to) / 2, y + random() * 1.4)} ${turnBack(to, y + random() * 0.8)}`;
      leftToRight = !leftToRight;
    }
    y += gap * (1 + random() * 0.22);
  }
  return path;
}

/** The points of a circle that is a little out of round. */
export function circle(
  centreX: number,
  centreY: number,
  radius: number,
  seed: number,
): Point[] {
  const random = createRandom(seed);
  return Array.from({ length: 14 }, (_, i) => {
    const turn = (i / 14) * Math.PI * 2;
    const distance = radius * (1 + random() * 0.045);
    return [
      centreX + Math.cos(turn) * distance,
      centreY + Math.sin(turn) * distance,
    ] as const;
  });
}
