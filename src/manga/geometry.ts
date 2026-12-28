import type { Box, Bubble, Point } from "./types";

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;

/** Art is exported at twice its size on the stage, to stay sharp when scaled. */
export const ART_SCALE = 2;

export function boundingBox(points: Point[]): Box {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return [left, top, Math.max(...xs) - left, Math.max(...ys) - top];
}

export function toLocal(points: Point[], [left, top]: Box): Point[] {
  return points.map(([x, y]) => [x - left, y - top]);
}

export function centroid(points: Point[]): Point {
  let area = 0;
  let cx = 0;
  let cy = 0;
  points.forEach(([x1, y1], i) => {
    const [x2, y2] = points[(i + 1) % points.length]!;
    const cross = x1 * y2 - x2 * y1;
    area += cross;
    cx += (x1 + x2) * cross;
    cy += (y1 + y2) * cross;
  });
  return [cx / (3 * area), cy / (3 * area)];
}

export const toClipPath = (points: Point[]) =>
  `polygon(${points.map(([x, y]) => `${x}px ${y}px`).join(", ")})`;

export const toSvgPoints = (points: Point[]) =>
  points.map((point) => point.join(",")).join(" ");

/** Outline of a bubble, relative to its own box. */
export function bubblePath({ kind = "speech", box, tail }: Bubble): string {
  const [left, top, width, height] = box;
  if (kind === "caption") return `M0 0H${width}V${height}H0Z`;

  const rx = width / 2;
  const ry = height / 2;
  const at = (angle: number, radius = 1) =>
    `${rx + Math.cos(angle) * rx * radius} ${ry + Math.sin(angle) * ry * radius}`;
  const tip: Point | undefined = tail && [tail[0] - left, tail[1] - top];
  const angle = tip ? Math.atan2((tip[1] - ry) / ry, (tip[0] - rx) / rx) : 0;

  if (kind === "shout") {
    const spikes = 14;
    const corners: string[] = [];
    for (let i = 0; i < spikes; i++) {
      const spike = angle + (i / spikes) * Math.PI * 2;
      corners.push(i === 0 && tip ? tip.join(" ") : at(spike, i % 2 ? 1 : 1.12));
      corners.push(at(spike + Math.PI / spikes, 0.82));
    }
    return `M${corners.join("L")}Z`;
  }

  if (!tip) return `M${at(0)}A${rx} ${ry} 0 1 1 ${at(Math.PI)}A${rx} ${ry} 0 1 1 ${at(0)}Z`;
  const spread = 0.17;
  return `M${at(angle + spread)}A${rx} ${ry} 0 1 1 ${at(angle - spread)}L${tip.join(" ")}Z`;
}
