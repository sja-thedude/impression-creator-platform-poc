import type { Niche } from "./types";

export type Point3 = readonly [x: number, y: number, z: number];
export type Shape = { niche: Niche; points: Point3[]; lines: (readonly [number, number])[]; bright: number[] };

const loop = (...ids: number[]) => ids.map((id, i) => [id, ids[(i + 1) % ids.length]] as const);
const path = (...ids: number[]) => ids.slice(1).map((id, i) => [ids[i], id] as const);

/** Things creators film, drawn as constellations. Original shapes, in a box from -1 to 1. */
export const SHAPES: Shape[] = [
  {
    niche: "food",
    points: [[-0.16, -0.5, 0], [0.2, -0.5, 0.1], [0.46, 0.2, 0.25], [0.34, 0.78, 0], [-0.34, 0.78, 0.1], [-0.46, 0.2, -0.2], [-0.98, -0.48, 0.1], [0.82, -0.34, -0.1], [0.88, 0.16, 0], [0.02, -0.82, 0], [0.02, -1.04, 0]],
    lines: [...loop(0, 1, 2, 3, 4, 5), ...path(5, 6, 0), ...path(1, 7, 8, 2), ...path(0, 9, 1), [9, 10]],
    bright: [6, 10, 2],
  },
  {
    niche: "beauty",
    points: [[-0.52, -0.16, 0.2], [0.52, -0.16, 0.2], [0.52, 0.86, 0.2], [-0.52, 0.86, 0.2], [-0.18, -0.4, 0], [0.18, -0.4, 0], [-0.28, -0.46, 0.1], [0.28, -0.46, 0.1], [0.28, -0.94, 0], [-0.28, -0.94, 0], [-0.52, 0.32, 0.2], [0.52, 0.22, 0.2], [0.34, -0.3, -0.35], [0.76, 0.7, -0.35]],
    lines: [...loop(0, 1, 2, 3), ...path(0, 4, 5, 1), ...loop(6, 7, 8, 9), [10, 11], ...path(1, 12, 13, 2)],
    bright: [8, 10, 13],
  },
  {
    niche: "travel",
    points: [[-0.95, -0.36, 0], [0.95, -0.36, 0], [0.95, 0.62, 0], [-0.95, 0.62, 0], [-0.38, -0.36, 0], [-0.22, -0.68, 0], [0.26, -0.68, 0], [0.42, -0.36, 0], ...Array.from({ length: 7 }, (_, i): Point3 => [0.02 + 0.38 * Math.cos((i / 7) * 2 * Math.PI), 0.13 + 0.38 * Math.sin((i / 7) * 2 * Math.PI), 0.45]), [0.7, -0.12, 0.1], [0.02, 0.13, 0.5]],
    lines: [...loop(0, 4, 7, 1, 2, 3), ...path(4, 5, 6, 7), ...loop(8, 9, 10, 11, 12, 13, 14)],
    bright: [16, 15, 5],
  },
  {
    niche: "fitness",
    points: [[-0.86, -0.46, 0], [-0.42, -0.44, 0.1], [-0.16, -0.06, 0.2], [0.34, 0.12, 0.2], [0.92, 0.26, 0.1], [0.98, 0.46, 0], [-0.94, 0.46, 0], [-0.94, 0.02, -0.1], [-0.9, 0.66, 0], [0.9, 0.66, 0], [0.02, -0.24, -0.1], [0.28, -0.06, -0.1], [-0.3, 0.3, 0.3], [0.3, 0.34, 0.3]],
    lines: [...loop(0, 1, 2, 3, 4, 5, 6, 7), ...path(6, 8, 9, 5), ...path(1, 10, 2), ...path(10, 11, 3), ...path(7, 12, 13, 4)],
    bright: [0, 4, 12],
  },
  {
    niche: "tech",
    points: [...Array.from({ length: 9 }, (_, i): Point3 => [-0.74 * Math.cos((i / 8) * Math.PI), -0.05 - 0.8 * Math.sin((i / 8) * Math.PI), 0]), [-0.94, 0.1, 0.2], [-0.54, 0.04, 0.3], [-0.5, 0.7, 0.3], [-0.9, 0.66, 0.2], [0.94, 0.1, 0.2], [0.54, 0.04, 0.3], [0.5, 0.7, 0.3], [0.9, 0.66, 0.2]],
    lines: [...path(0, 1, 2, 3, 4, 5, 6, 7, 8), ...loop(0, 10, 11, 12, 9), ...loop(8, 14, 15, 16, 13)],
    bright: [4, 11, 15],
  },
];

const STEP = (2 * Math.PI) / SHAPES.length;
/** Yaw that brings a shape to the front. */
export const yawFor = (index: number) => -index * STEP;
/** The shape nearest the viewer. */
export const facing = (yaw: number) => (((Math.round(-yaw / STEP) % SHAPES.length) + SHAPES.length) % SHAPES.length);

/** Places one point of one shape on the turning ring. x and y are in units of the ring radius. */
export function place(index: number, [px, py, pz]: Point3, yaw: number, pitch: number, size = 0.62) {
  const a = index * STEP + yaw;
  // Each shape keeps facing outwards, so it turns as the ring turns.
  const lx = px * size, lz = 1 + pz * size;
  const x = lx * Math.cos(a) + lz * Math.sin(a);
  const z = lz * Math.cos(a) - lx * Math.sin(a);
  const y = py * size;
  const y2 = y * Math.cos(pitch) - z * Math.sin(pitch) * 0.6;
  const scale = 2.6 / (3.6 - z);
  return { x: x * scale * 1.15, y: y2 * scale, depth: z, scale };
}
